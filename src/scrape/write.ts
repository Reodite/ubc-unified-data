import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { planChunkedArray, readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR, Output, PRETTY_LIMIT, type DatasetInfo } from "../core/output.ts";
import { utcnow } from "../core/utils.ts";
import { string } from "../documents/source.ts";
import { urlKey, type Article, type CollectionResult, type HostSource, type InventoryStatus } from "./model.ts";

/** Marks coverage written by the combined sitemap, link-following and browser-escalation crawl. */
export const SCRAPE_PIPELINE = "combined-links-v1";

export const INVENTORY_STATUSES: readonly InventoryStatus[] = [
  "collected",
  "excluded",
  "unavailable",
  "failed",
  "duplicate",
  "no_prose",
  "deferred",
];

export interface HostSummary extends Record<string, unknown> {
  title: string;
  /** Display name the homepage title gave this host; null or absent when it named none. */
  site_name?: string | null;
  status: "complete" | "complete_with_unavailable" | "complete_with_failures" | "bounded" | "partial" | "not_collected";
  mode: string;
  folder: string;
  articles: number;
  inventory_urls: number;
  dispositions: Record<InventoryStatus, number>;
  discovery_errors: string[];
  updated_at: string;
  datasets: DatasetInfo[];
}

/** Stored row for an article: it names the Markdown body instead of repeating its bytes. */
function articleRow(article: Article): Record<string, unknown> {
  const { content_markdown: _body, ...row } = article;
  return row;
}

/** Body text for an article: the in-memory text, or the file a carried-over row names. */
async function markdownBody(root: string, host: string, article: Article): Promise<string> {
  if (typeof article.content_markdown === "string" && article.content_markdown.trim()) return article.content_markdown;
  if (!article.markdown_id) throw new Error(`Article has no standalone Markdown: ${article.id}`);
  return readFile(path.join(root, "documents", host, "markdown", article.markdown_id), "utf8");
}

/** List the entries in a host's Markdown folder; a host with no articles can lack that folder. */
export async function readHostMarkdownEntries(hostFolder: string): Promise<Dirent[]> {
  try {
    return await readdir(path.join(hostFolder, "markdown"), { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

const REFERENCE_TABLES: Record<string, string[]> = {
  "vancouver.housing.ubc.ca": [
    "housing/residences.json",
    "housing/room_types.json",
    "housing/fee_pages.json",
    "housing/guidance.json",
    "housing/fee_tables.json",
  ],
  "learningcommons.ubc.ca": ["student-support/learning_commons_pages.json"],
};

/** Write one host folder: Markdown bodies, article index, inventory and coverage. */
export async function writeHost(source: HostSource, result: CollectionResult, root = DATA_DIR): Promise<HostSummary> {
  const references = new Map<string, Array<{ path: string; id: string | number | null }>>();
  for (const file of REFERENCE_TABLES[source.host] ?? []) {
    const rows = JSON.parse(await readFile(path.join(root, file), "utf8")) as Array<Record<string, unknown>>;
    for (const row of rows) {
      const url = string(row.source_url);
      if (!url) continue;
      const key = urlKey(url);
      references.set(key, [
        ...(references.get(key) ?? []),
        { path: file, id: typeof row.id === "string" || typeof row.id === "number" ? row.id : null },
      ]);
    }
  }
  const out = new Output(`documents/${source.host}`, root);
  const bodies = new Output(`documents/${source.host}/markdown`, root);
  out.describe("articles", {
    grain: "one public UBC Markdown document",
    columns: {
      id: "Stable document id derived from the host and canonical page URL",
      host: "Host name of the source",
      source_url: "Public page to cite; content remains subject to publisher terms",
      title: "Page title",
      content_sha256: "SHA-256 of title plus newline plus the standalone Markdown body",
      markdown_id: "File name of the Markdown body under documents/<host>/markdown/",
      campus: "Campus label when known, otherwise null",
      source_modified_at: "Publisher/API/sitemap modification time when exposed; null otherwise",
      retrieved_at: "Original retrieval time of the input snapshot, not its conversion time",
      source_records: "References back to preserved structured/mirrored tables",
      links: "Links extracted from the Markdown body",
      warnings: "Source and conversion limitations",
      alternate_urls: "Other public addresses that resolve to the same document",
    },
  });
  for (const article of result.articles) {
    const links = references.get(urlKey(article.source_url)) ?? [];
    article.source_records.push(...links);
    await bodies.raw(article.markdown_id, await markdownBody(root, source.host, article), {
      source: article.source_url,
    });
  }
  await out.chunkedJson(
    planChunkedArray("articles.json", result.articles.map(articleRow), {
      indent: result.articles.length > PRETTY_LIMIT ? null : 2,
    }),
    { source: `https://${source.host}/` },
  );
  await out.chunkedJson(
    planChunkedArray("_inventory.json", result.inventory, {
      indent: result.inventory.length > PRETTY_LIMIT ? null : 2,
    }),
  );
  const dispositions: Record<InventoryStatus, number> = {
    collected: 0,
    excluded: 0,
    unavailable: 0,
    failed: 0,
    duplicate: 0,
    no_prose: 0,
    deferred: 0,
  };
  for (const row of result.inventory) dispositions[row.status]++;
  const status = result.discoveryErrors.length
    ? "partial"
    : dispositions.deferred
      ? "bounded"
      : dispositions.failed
        ? "complete_with_failures"
        : dispositions.unavailable
          ? "complete_with_unavailable"
          : "complete";
  await out.json("_coverage.json", {
    host: source.host,
    status,
    mode: source.strategy,
    pipeline: SCRAPE_PIPELINE,
    format: "markdown",
    site_name: result.site_name ?? null,
    inventory_urls: result.inventory.length,
    articles: result.articles.length,
    dispositions,
    discovery_errors: result.discoveryErrors,
    discovery_notes: result.discoveryNotes,
    ...(result.retained ? { retained: result.retained } : {}),
    ...(result.budget ? { budget: result.budget } : {}),
    definitions: {
      complete:
        "Declared source inventories and discovered in-scope links are exhausted; not a claim about unlinked pages or the entire UBC web.",
      unavailable:
        "Advertised URL is unavailable after bounded retries, or blocked by access/robots restrictions; the inventory records the reason.",
      no_prose:
        "No explanatory body remained in the retrieved representation; interactive-only material is not reconstructed.",
      complete_with_failures:
        "The declared inventory was exhausted and some URLs failed conversion; each failed URL carries its reason in the inventory.",
      bounded:
        "The per-source page and time budget ended before the declared inventory was exhausted; deferred URLs stay listed with their reason for a later run.",
      retained:
        "Inventory rows kept from the earlier run for URLs this run did not fetch; each carries that note in its discovery provenance.",
      mirror:
        "Coverage refers to the existing mirrored article inventory, with its original timestamps; missing bodies may be fetched from their public pages.",
    },
  });
  if (status !== "partial") {
    await out.prune({ skip: ["markdown"] });
    await bodies.prune();
  }
  return {
    title: result.site_name ?? source.title,
    site_name: result.site_name ?? null,
    status,
    mode: source.strategy,
    folder: `documents/${source.host}`,
    articles: result.articles.length,
    inventory_urls: result.inventory.length,
    dispositions,
    discovery_errors: result.discoveryErrors,
    updated_at: utcnow(),
    datasets: [...out.datasets, ...bodies.datasets],
  };
}

/** Read the three per-host index files for a completed host. */
export async function readHostIndex(host: string, root = DATA_DIR): Promise<Record<string, unknown>> {
  const folder = path.join(root, "documents", host);
  const [articles, inventory, coverage] = await Promise.all([
    readChunkedArray(root, `documents/${host}/articles.json`),
    readChunkedArray(root, `documents/${host}/_inventory.json`),
    readFile(path.join(folder, "_coverage.json"), "utf8"),
  ]);
  return {
    host,
    articles,
    inventory,
    coverage: JSON.parse(coverage),
  };
}
