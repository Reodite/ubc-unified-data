import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR } from "../core/output.ts";
import { object, string, type Row } from "../documents/source.ts";
import { publicUbcUrl } from "./fetch.ts";
import { normalizeHost } from "./hosts.ts";
import { markdownLinks } from "./markdown.ts";
import { contentHash, documentId, HOST_CAMPUSES, markdownId, type InventoryStatus } from "./model.ts";
import { INVENTORY_STATUSES } from "./write.ts";

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function localPath(root: string, relative: string, prefix: string): string {
  const target = path.resolve(root, relative);
  check(target.startsWith(`${path.resolve(root, prefix)}${path.sep}`), `Unsafe document path: ${relative}`);
  return target;
}

/** Validate every host folder, article row, Markdown body, inventory and coverage count. */
export async function checkDocuments(root = DATA_DIR, selected?: string[]): Promise<Row> {
  const documentsRoot = path.join(root, "documents");
  const hostnames = (await readdir(documentsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const keys = selected?.length ? selected : hostnames;
  check(keys.length > 0, "No document hosts recorded");
  for (const key of keys) check(hostnames.includes(key), `Unknown document host: ${key}`);
  const allIds = new Set<string>();
  const referenceCache = new Map<string, Set<unknown>>();
  const results: Row[] = [];
  let totalDocuments = 0;
  for (const key of keys) {
    check(normalizeHost(key) === key && !key.includes(".."), `Invalid host folder: ${key}`);
    const prefix = `documents/${key}`;
    const folder = path.join(root, prefix);
    const entries = await readdir(folder, { withFileTypes: true });
    for (const entry of entries) {
      const allowedFile =
        entry.isFile() &&
        (entry.name === "articles.json" ||
          entry.name === "_coverage.json" ||
          /^_inventory(?:\.\d{3})?\.json$/.test(entry.name));
      const allowedDirectory = entry.isDirectory() && entry.name === "markdown";
      check(allowedFile || allowedDirectory, `Unexpected file or directory in host folder: ${prefix}/${entry.name}`);
    }
    const markdownPrefix = `${prefix}/markdown`;
    const markdownFolder = path.join(root, markdownPrefix);
    const markdownEntries = await readdir(markdownFolder, { withFileTypes: true });
    for (const entry of markdownEntries)
      check(entry.isFile() && entry.name.endsWith(".md"), `Unexpected file in markdown folder: ${key}/${entry.name}`);
    const markdownFiles = new Set(markdownEntries.map((entry) => entry.name));
    const articles: unknown = JSON.parse(await readFile(path.join(folder, "articles.json"), "utf8"));
    const inventory: unknown[] = await readChunkedArray(root, `${prefix}/_inventory.json`);
    const coverage = object(JSON.parse(await readFile(path.join(folder, "_coverage.json"), "utf8")));
    check(Array.isArray(articles) && Array.isArray(inventory), `Article/inventory envelopes must be arrays: ${key}`);
    check(coverage.host === key, `Coverage host mismatch: ${key}`);
    check(coverage.format === "markdown", `Unexpected document format: ${key}`);
    check(
      ["complete", "complete_with_unavailable", "complete_with_failures", "bounded"].includes(String(coverage.status)),
      `Host ${key} is ${coverage.status ?? "missing"}`,
    );
    check(
      coverage.articles === articles.length && coverage.inventory_urls === inventory.length,
      `Coverage count mismatch: ${key}`,
    );
    check(
      Array.isArray(coverage.discovery_errors) && coverage.discovery_errors.length === 0,
      `Incomplete source discovery: ${key}`,
    );

    const ids = new Set<string>();
    const urls = new Set<string>();
    const seenFiles = new Set<string>();
    for (const raw of articles) {
      const article = object(raw);
      const id = string(article.id);
      check(id && !allIds.has(id), `Missing/duplicate document id: ${key}:${id}`);
      allIds.add(id);
      ids.add(id);
      const host = string(article.host);
      const title = string(article.title);
      const sourceUrl = string(article.source_url);
      check(host === key, `Article host mismatch: ${id}`);
      check(title, `Empty article title: ${id}`);
      check(
        !("content_html" in article) &&
          !("content_text" in article) &&
          !("content_markdown" in article) &&
          !("category" in article) &&
          !("subcategory" in article) &&
          !("source_id" in article) &&
          !("audience" in article),
        `Removed or raw article field found: ${id}`,
      );
      check(id === documentId(host, sourceUrl), `Document id does not match host and URL: ${id}`);
      const canonical = publicUbcUrl(sourceUrl);
      check(!urls.has(canonical), `Duplicate document URL: ${canonical}`);
      urls.add(canonical);
      const markdownName = string(article.markdown_id);
      check(
        markdownName === markdownId(id) && path.basename(markdownName) === markdownName && markdownName.endsWith(".md"),
        `Unsafe document Markdown name: ${id}`,
      );
      check(!seenFiles.has(markdownName), `Duplicate Markdown file reference: ${id}`);
      seenFiles.add(markdownName);
      const markdownPath = localPath(root, `${markdownPrefix}/${markdownName}`, markdownPrefix);
      let markdown: string;
      try {
        markdown = await readFile(markdownPath, "utf8");
      } catch {
        throw new Error(`Missing standalone Markdown: ${id}`);
      }
      check(markdown.trim(), `Empty document Markdown: ${id}`);
      const links = markdownLinks(markdown);
      check(JSON.stringify(article.links) === JSON.stringify(links), `Document link metadata mismatch: ${id}`);
      check(article.content_sha256 === contentHash(title, markdown), `Document content hash mismatch: ${id}`);
      check(
        article.campus === null || HOST_CAMPUSES.includes(article.campus as (typeof HOST_CAMPUSES)[number]),
        `Unexpected document campus: ${id}`,
      );
      check(Number.isFinite(Date.parse(string(article.retrieved_at))), `Invalid document retrieval time: ${id}`);
      check(
        article.source_modified_at === null || Number.isFinite(Date.parse(string(article.source_modified_at))),
        `Invalid document modification time: ${id}`,
      );
      check(Array.isArray(article.links) && Array.isArray(article.warnings), `Missing article metadata arrays: ${id}`);
      check(
        Array.isArray(article.alternate_urls) &&
          (article.alternate_urls as unknown[]).every((item) => typeof item === "string"),
        `Missing alternate URL list: ${id}`,
      );
      check(Array.isArray(article.source_records), `Missing source record list: ${id}`);
      for (const rawReference of article.source_records) {
        const reference = object(rawReference);
        const file = string(reference.path);
        const absolute = path.resolve(root, file);
        check(
          file.endsWith(".json") && absolute.startsWith(`${path.resolve(root)}${path.sep}`),
          `Unsafe source reference: ${file}`,
        );
        let known = referenceCache.get(file);
        if (!known) {
          const rows = JSON.parse(await readFile(absolute, "utf8")) as Row[];
          check(Array.isArray(rows), `Referenced source is not a row array: ${file}`);
          known = new Set(rows.map((row) => row.id));
          referenceCache.set(file, known);
        }
        if (reference.id !== null)
          check(known.has(reference.id), `Dangling source reference: ${id} -> ${file}:${reference.id}`);
      }
    }
    check(seenFiles.size === markdownFiles.size, `Unlisted Markdown file in ${key}`);
    for (const file of markdownFiles) check(seenFiles.has(file), `Unlisted Markdown file in ${key}: ${file}`);

    const dispositions: Record<InventoryStatus, number> = Object.fromEntries(
      INVENTORY_STATUSES.map((status) => [status, 0]),
    ) as Record<InventoryStatus, number>;
    const inventoryUrls = new Set<string>();
    const collectedIds = new Set<string>();
    for (const raw of inventory) {
      const entry = object(raw);
      const status = String(entry.status) as InventoryStatus;
      check(Object.hasOwn(dispositions, status), `Unknown inventory status: ${key}:${status}`);
      dispositions[status]++;
      const url = string(entry.url);
      check(url && !inventoryUrls.has(url), `Duplicate/missing inventory URL: ${key}:${url}`);
      inventoryUrls.add(url);
      check(Array.isArray(entry.discovered_by) && entry.discovered_by.length, `No discovery source: ${url}`);
      if (status === "collected" || status === "duplicate") {
        check(ids.has(string(entry.article_id)), `Dangling inventory article: ${url}`);
        if (status === "collected") collectedIds.add(string(entry.article_id));
      } else check(string(entry.reason), `Unexplained inventory exclusion/failure: ${url}`);
    }
    check(
      collectedIds.size === ids.size && dispositions.collected === articles.length,
      `Incomplete article inventory accounting: ${key}`,
    );
    if (dispositions.failed > 0)
      check(
        ["complete_with_failures", "partial", "bounded"].includes(String(coverage.status)),
        `Failed URLs without a failure status: ${key}`,
      );
    for (const status of INVENTORY_STATUSES)
      check(
        object(coverage.dispositions)[status] === dispositions[status],
        `Disposition count mismatch: ${key}:${status}`,
      );
    const markdownBytes = (
      await Promise.all([...markdownFiles].map((name) => stat(path.join(markdownFolder, name))))
    ).reduce((sum, info) => sum + info.size, 0);
    totalDocuments += articles.length;
    results.push({
      host: key,
      articles: articles.length,
      inventory_urls: inventory.length,
      unavailable: dispositions.unavailable,
      markdown_bytes: markdownBytes,
      status: coverage.status,
    });
  }
  return {
    hosts: results.length,
    documents: totalDocuments,
    results,
    note: "Checks confirm folder layout, safe Markdown, hashes, links and inventory counts. They do not confirm source accuracy, freshness or eligibility.",
  };
}
