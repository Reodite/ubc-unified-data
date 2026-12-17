import type { Dirent } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR } from "../core/output.ts";
import { object, string, type Row } from "../documents/source.ts";
import {
  DOCUMENTS_INDEX_FILE,
  DOCUMENTS_INDEX_FORMAT,
  documentsIndexEntry,
  documentsIndexTotals,
  type DocumentsIndexHost,
} from "./documents-index.ts";
import { publicUbcUrl } from "./fetch.ts";
import { hostSources, normalizeHost } from "./hosts.ts";
import { markdownLinks } from "./markdown.ts";
import { contentHash, documentId, HOST_CAMPUSES, markdownId, type InventoryStatus } from "./model.ts";
import { INVENTORY_STATUSES, readHostMarkdownEntries } from "./write.ts";

const COVERAGE_PIPELINES = new Set(["combined-links-v1", "document-archive-v1"]);
const COVERAGE_MODES = new Set(["wordpress", "drupal", "sitemap", "links", "mirror", "auto", "archive"]);
const COVERAGE_STATUSES = new Set(["complete", "complete_with_unavailable", "complete_with_failures", "bounded"]);

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function localPath(root: string, relative: string, prefix: string): string {
  const target = path.resolve(root, relative);
  check(target.startsWith(`${path.resolve(root, prefix)}${path.sep}`), `Unsafe document path: ${relative}`);
  return target;
}

interface HostCheckData {
  host: string;
  result: Row;
  ids: string[];
  sourceUrls: Array<{ url: string; id: string }>;
  alternateUrls: Array<{ url: string; id: string }>;
  duplicateRefs: Array<{ url: string; articleId: string }>;
  indexEntry: DocumentsIndexHost;
}

async function sumHostFiles(folder: string, entries: Dirent[], pattern: RegExp): Promise<number> {
  const names = entries.filter((entry) => entry.isFile() && pattern.test(entry.name)).map((entry) => entry.name);
  const sizes = await Promise.all(names.map(async (name) => (await stat(path.join(folder, name))).size));
  return sizes.reduce((sum, size) => sum + size, 0);
}

async function checkHost(
  root: string,
  key: string,
  referenceCache: Map<string, Promise<Set<unknown>>>,
  titles: ReadonlyMap<string, string>,
): Promise<HostCheckData> {
  check(normalizeHost(key) === key && !key.includes(".."), `Invalid host folder: ${key}`);
  const prefix = `documents/${key}`;
  const folder = path.join(root, prefix);
  const entries = await readdir(folder, { withFileTypes: true });
  for (const entry of entries) {
    const allowedFile =
      entry.isFile() &&
      (/^articles(?:\.\d{3})?\.json$/.test(entry.name) ||
        entry.name === "_coverage.json" ||
        /^_inventory(?:\.\d{3})?\.json$/.test(entry.name));
    const allowedDirectory = entry.isDirectory() && entry.name === "markdown";
    check(allowedFile || allowedDirectory, `Unexpected file or directory in host folder: ${prefix}/${entry.name}`);
  }
  const markdownPrefix = `${prefix}/markdown`;
  const markdownFolder = path.join(root, markdownPrefix);
  const markdownEntries = await readHostMarkdownEntries(folder);
  for (const entry of markdownEntries)
    check(entry.isFile() && entry.name.endsWith(".md"), `Unexpected file in markdown folder: ${key}/${entry.name}`);
  const markdownFiles = new Set(markdownEntries.map((entry) => entry.name));
  const articles = await readChunkedArray(root, `${prefix}/articles.json`);
  const inventory = await readChunkedArray(root, `${prefix}/_inventory.json`);
  const coverage = object(JSON.parse(await readFile(path.join(folder, "_coverage.json"), "utf8")));
  check(Array.isArray(articles) && Array.isArray(inventory), `Article/inventory envelopes must be arrays: ${key}`);
  check(coverage.host === key, `Coverage host mismatch: ${key}`);
  check(coverage.format === "markdown", `Unexpected document format: ${key}`);
  check(
    typeof coverage.status === "string" && COVERAGE_STATUSES.has(coverage.status),
    `Host ${key} is ${coverage.status ?? "missing"}`,
  );
  check(
    typeof coverage.pipeline === "string" && COVERAGE_PIPELINES.has(coverage.pipeline),
    `Unexpected coverage pipeline: ${key}`,
  );
  check(typeof coverage.mode === "string" && COVERAGE_MODES.has(coverage.mode), `Unexpected coverage mode: ${key}`);
  check(
    coverage.site_name === null || (typeof coverage.site_name === "string" && coverage.site_name.trim().length > 0),
    `Invalid coverage site name: ${key}`,
  );
  check(
    Array.isArray(coverage.discovery_notes) && coverage.discovery_notes.every((item) => typeof item === "string"),
    `Invalid coverage discovery notes: ${key}`,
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
  const sourceUrls: Array<{ url: string; id: string }> = [];
  const alternateUrls: Array<{ url: string; id: string }> = [];
  for (const raw of articles) {
    const article = object(raw);
    const id = string(article.id);
    check(id && !ids.has(id), `Missing/duplicate document id: ${key}:${id}`);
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
    sourceUrls.push({ url: canonical, id });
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
    check(Array.isArray(article.alternate_urls), `Missing alternate URL list: ${id}`);
    const alternateSeen = new Set<string>();
    for (const rawAlternate of article.alternate_urls as unknown[]) {
      check(typeof rawAlternate === "string", `Invalid alternate URL: ${id}`);
      let alternate: string;
      try {
        alternate = publicUbcUrl(rawAlternate);
      } catch {
        throw new Error(`Invalid alternate URL: ${id}: ${rawAlternate}`);
      }
      check(alternate === rawAlternate, `Non-canonical alternate URL: ${id}: ${rawAlternate}`);
      check(alternate !== canonical, `Alternate URL repeats document URL: ${id}: ${alternate}`);
      check(!alternateSeen.has(alternate), `Duplicate alternate URL: ${id}: ${alternate}`);
      alternateSeen.add(alternate);
      alternateUrls.push({ url: alternate, id });
    }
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
        known = (async () => {
          const rows = JSON.parse(await readFile(absolute, "utf8")) as Row[];
          check(Array.isArray(rows), `Referenced source is not a row array: ${file}`);
          return new Set(rows.map((row) => row.id));
        })();
        referenceCache.set(file, known);
      }
      if (reference.id !== null)
        check((await known).has(reference.id), `Dangling source reference: ${id} -> ${file}:${reference.id}`);
    }
  }
  check(seenFiles.size === markdownFiles.size, `Unlisted Markdown file in ${key}`);
  for (const file of markdownFiles) check(seenFiles.has(file), `Unlisted Markdown file in ${key}: ${file}`);

  const dispositions: Record<InventoryStatus, number> = Object.fromEntries(
    INVENTORY_STATUSES.map((status) => [status, 0]),
  ) as Record<InventoryStatus, number>;
  const inventoryUrls = new Set<string>();
  const collectedIds = new Set<string>();
  const duplicateRefs: Array<{ url: string; articleId: string }> = [];
  for (const raw of inventory) {
    const entry = object(raw);
    const status = String(entry.status) as InventoryStatus;
    check(
      typeof entry.status === "string" && Object.hasOwn(dispositions, status),
      `Unknown inventory status: ${key}:${status}`,
    );
    dispositions[status]++;
    const url = string(entry.url);
    check(typeof entry.url === "string" && url.length > 0, `Missing inventory URL: ${key}`);
    check(!inventoryUrls.has(url), `Duplicate inventory URL: ${key}:${url}`);
    inventoryUrls.add(url);
    check(
      Array.isArray(entry.discovered_by) &&
        entry.discovered_by.length > 0 &&
        entry.discovered_by.every((item) => typeof item === "string" && item.trim().length > 0),
      `Invalid discovery source: ${key}:${url}`,
    );
    check(
      entry.source_modified_at === null ||
        (typeof entry.source_modified_at === "string" && Number.isFinite(Date.parse(entry.source_modified_at))),
      `Invalid inventory modification time: ${key}:${url}`,
    );
    check(entry.reason === null || typeof entry.reason === "string", `Invalid inventory reason: ${key}:${url}`);
    check(
      entry.article_id === null || typeof entry.article_id === "string",
      `Invalid inventory article id: ${key}:${url}`,
    );
    if ("resolved_url" in entry)
      check(
        typeof entry.resolved_url === "string" && entry.resolved_url.length > 0,
        `Invalid resolved URL: ${key}:${url}`,
      );
    if ("http_status" in entry)
      check(
        entry.http_status === null ||
          (typeof entry.http_status === "number" &&
            Number.isInteger(entry.http_status) &&
            entry.http_status >= 100 &&
            entry.http_status <= 599),
        `Invalid HTTP status: ${key}:${url}`,
      );
    if (status === "collected" || status === "duplicate") {
      check(
        typeof entry.article_id === "string" && entry.article_id.length > 0,
        `Missing inventory article: ${key}:${url}`,
      );
      if (status === "collected") {
        check(ids.has(entry.article_id), `Dangling inventory article: ${url}`);
        collectedIds.add(entry.article_id);
      } else duplicateRefs.push({ url, articleId: entry.article_id });
    } else {
      check(entry.article_id === null, `Unexpected inventory article id: ${key}:${url}`);
      check(
        typeof entry.reason === "string" && entry.reason.trim().length > 0,
        `Unexplained inventory exclusion/failure: ${url}`,
      );
    }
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
  const articlesBytes = await sumHostFiles(folder, entries, /^articles(?:\.\d{3})?\.json$/);
  const inventoryBytes = await sumHostFiles(folder, entries, /^_inventory(?:\.\d{3})?\.json$/);
  const coverageBytes = (await stat(path.join(folder, "_coverage.json"))).size;
  const siteName = coverage.site_name as string | null;
  const indexEntry = documentsIndexEntry({
    host: key,
    title: siteName ?? titles.get(key) ?? key,
    site_name: siteName,
    status: String(coverage.status),
    mode: String(coverage.mode),
    pipeline: String(coverage.pipeline),
    articles: articles.length,
    inventory_urls: inventory.length,
    markdown_bytes: markdownBytes,
    articles_bytes: articlesBytes,
    inventory_bytes: inventoryBytes,
    coverage_bytes: coverageBytes,
  });
  return {
    host: key,
    result: {
      host: key,
      articles: articles.length,
      inventory_urls: inventory.length,
      unavailable: dispositions.unavailable,
      markdown_bytes: markdownBytes,
      status: coverage.status,
    },
    ids: [...ids],
    sourceUrls,
    alternateUrls,
    duplicateRefs,
    indexEntry,
  };
}

/** Validate every host folder, article row, Markdown body, inventory, coverage count and root index. */
export async function checkDocuments(
  root = DATA_DIR,
  selected?: string[],
  options: { concurrency?: number } = {},
): Promise<Row> {
  const documentsRoot = path.join(root, "documents");
  const hostnames = (await readdir(documentsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const keys = selected?.length ? selected : hostnames;
  check(keys.length > 0, "No document hosts recorded");
  for (const key of keys) check(hostnames.includes(key), `Unknown document host: ${key}`);
  const referenceCache = new Map<string, Promise<Set<unknown>>>();
  const titles = new Map(hostSources().map((source) => [source.host, source.title]));
  const results: Array<Row | undefined> = new Array(keys.length);
  const hostData: Array<HostCheckData | undefined> = new Array(keys.length);
  let next = 0;
  const worker = async () => {
    for (;;) {
      const index = next++;
      if (index >= keys.length) return;
      const key = keys[index]!;
      const data = await checkHost(root, key, referenceCache, titles);
      results[index] = data.result;
      hostData[index] = data;
    }
  };
  await Promise.all(Array.from({ length: Math.min(options.concurrency ?? 8, keys.length) }, worker));
  const checked = hostData as HostCheckData[];
  const allIds = new Map<string, string>();
  const sourceUrls = new Map<string, string>();
  const alternateUrls = new Map<string, string>();
  for (const data of checked) {
    for (const id of data.ids) {
      const previous = allIds.get(id);
      check(!previous, `Duplicate document id across hosts: ${id} (${previous} and ${data.host})`);
      allIds.set(id, data.host);
    }
    for (const { url, id } of data.sourceUrls) {
      const previous = sourceUrls.get(url);
      check(!previous, `Duplicate document URL across hosts: ${url} (${previous} and ${data.host}:${id})`);
      sourceUrls.set(url, `${data.host}:${id}`);
    }
    for (const { url, id } of data.alternateUrls) {
      const previous = alternateUrls.get(url);
      check(!previous, `Duplicate alternate URL across hosts: ${url} (${previous} and ${data.host}:${id})`);
      alternateUrls.set(url, `${data.host}:${id}`);
    }
  }
  const selectedHosts = new Set(checked.map((data) => data.host));
  for (const data of checked) {
    for (const { url, id } of data.alternateUrls)
      check(!sourceUrls.has(url), `Alternate URL collides with document URL: ${data.host}:${id} -> ${url}`);
    for (const { url, articleId } of data.duplicateRefs) {
      const targetHost = articleId.split(":")[1];
      if (selected?.length && !selectedHosts.has(targetHost ?? "")) continue;
      check(allIds.has(articleId), `Dangling duplicate inventory article: ${data.host}:${url} -> ${articleId}`);
    }
  }

  let rawIndex: unknown;
  try {
    rawIndex = JSON.parse(await readFile(path.join(root, DOCUMENTS_INDEX_FILE), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      throw new Error(`Missing documents index: ${DOCUMENTS_INDEX_FILE}`);
    throw error;
  }
  const index = object(rawIndex);
  check(index.format === DOCUMENTS_INDEX_FORMAT, `Unexpected documents index format: ${String(index.format)}`);
  check(Array.isArray(index.hosts), "Documents index hosts must be an array");
  const indexHosts = index.hosts.map((entry) => object(entry));
  const indexHostnames = indexHosts.map((entry) => string(entry.host));
  check(new Set(indexHostnames).size === indexHostnames.length, "Duplicate host in documents index");
  check(
    JSON.stringify(indexHostnames) === JSON.stringify(hostnames),
    "Documents index host list does not match stored hosts",
  );
  const indexByHost = new Map(indexHosts.map((entry) => [string(entry.host), entry]));
  for (const data of checked) {
    const entry = indexByHost.get(data.host);
    check(entry, `Missing host in documents index: ${data.host}`);
    check(JSON.stringify(entry) === JSON.stringify(data.indexEntry), `Documents index entry mismatch: ${data.host}`);
  }
  const expectedTotals = documentsIndexTotals(indexHosts as unknown as DocumentsIndexHost[]);
  check(JSON.stringify(index.totals) === JSON.stringify(expectedTotals), "Documents index totals mismatch");

  const finalResults = results as Row[];
  const totalDocuments = finalResults.reduce((sum, result) => sum + Number(result.articles), 0);
  return {
    hosts: finalResults.length,
    documents: totalDocuments,
    results: finalResults,
    note: "Checks confirm folder layout, safe Markdown, hashes, links, global URL uniqueness, inventory counts, coverage metadata and the root index. They do not confirm source accuracy, freshness or eligibility.",
  };
}
