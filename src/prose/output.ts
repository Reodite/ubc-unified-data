import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { CHUNK_BYTES, planChunkedArray, readChunkedArray, splitRecordEntries } from "../core/chunked-json.ts";
import { DATA_DIR, Output, PRETTY_LIMIT, type DatasetInfo } from "../core/output.ts";
import { utcnow } from "../core/utils.ts";
import { object, string } from "../documents/source.ts";
import { urlKey, type CollectionResult, type InventoryStatus, type ProseArticle, type ProseSource } from "./model.ts";
import { writeSignInBlacklist } from "./signin-blacklist.ts";

/** Replace a coverage file through a rename so a parallel run never reads it half-written. */
async function writeCoverage(target: string, payload: unknown): Promise<void> {
  const temporary = `${target}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600 });
  await rename(temporary, target);
}

const INVENTORY_STATUSES: readonly InventoryStatus[] = [
  "collected",
  "excluded",
  "unavailable",
  "failed",
  "duplicate",
  "no_prose",
  "deferred",
];

/** Fills every inventory status, so coverage written before a status existed still counts as zero there. */
function dispositionCounts(raw: Record<string, unknown>): Record<InventoryStatus, number> {
  return Object.fromEntries(
    INVENTORY_STATUSES.map((status) => [status, typeof raw[status] === "number" ? raw[status] : 0]),
  ) as Record<InventoryStatus, number>;
}

/** Marks coverage written by the combined sitemap, link-following and browser-escalation crawl. */
export const PROSE_PIPELINE = "combined-links-v1";

export interface ProseCategorySummary extends Record<string, unknown> {
  title: string;
  /** Display name the homepage title gave this source; null or absent when it named none. */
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
function articleRow(article: ProseArticle): Record<string, unknown> {
  const { content_markdown: _body, ...row } = article;
  return row;
}

/** Body text for an article: the in-memory text, or the file a carried-over row names. */
async function markdownBody(root: string, key: string, article: ProseArticle): Promise<string> {
  if (typeof article.content_markdown === "string" && article.content_markdown.trim()) return article.content_markdown;
  if (!article.markdown_id) throw new Error(`Article has no standalone Markdown: ${article.id}`);
  return readFile(path.join(root, "prose", key, "markdown", article.markdown_id), "utf8");
}

const REFERENCE_TABLES: Record<string, string[]> = {
  "student-housing": [
    "housing/residences.json",
    "housing/room_types.json",
    "housing/fee_pages.json",
    "housing/guidance.json",
    "housing/fee_tables.json",
  ],
  "learning-commons": ["student-support/learning_commons_pages.json"],
};

export async function writeProseCategory(
  source: ProseSource,
  result: CollectionResult,
  root = DATA_DIR,
): Promise<ProseCategorySummary> {
  const references = new Map<string, Array<{ path: string; id: string | number | null }>>();
  for (const file of REFERENCE_TABLES[source.key] ?? []) {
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
  const out = new Output(`prose/${source.key}`, root);
  out.describe("articles", {
    grain: "one canonical public UBC prose article, stored as sanitized Markdown",
    columns: {
      id: "Stable source-prefixed publisher identity, or canonical URL hash when none is exposed",
      category: "Always prose; structured datasets remain in their existing groups",
      subcategory: "Source subdivision within prose; curated keys or faculty hostnames",
      audience: "Declared source audience: curated student sources or public institutional sites",
      source_url: "Official public page to cite; content remains subject to publisher terms",
      content_sha256: "SHA-256 of title plus newline plus the standalone Markdown body",
      markdown_id: "File name of the standalone Markdown body under markdown/; the body is not repeated in this row",
      source_modified_at: "Publisher/API/sitemap modification time when exposed; null otherwise",
      retrieved_at: "Original retrieval time of the input snapshot, not its conversion time",
      source_records: "References back to preserved structured/mirrored tables",
      warnings: "Source and conversion limitations; complex table layouts are represented as labelled cell lists",
    },
  });
  for (const article of result.articles) {
    const links = references.get(urlKey(article.source_url)) ?? [];
    article.source_records.push(...links);
    await out.raw(`markdown/${article.markdown_id}`, await markdownBody(root, source.key, article), {
      source: article.source_url,
    });
  }
  await out.json("articles.json", result.articles.map(articleRow), { source: `https://${source.host}/` });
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
    source: source.key,
    status,
    mode: source.strategy,
    pipeline: PROSE_PIPELINE,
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
  if (status !== "partial") await out.prune();
  return {
    title: result.site_name ?? source.title,
    site_name: result.site_name ?? null,
    status,
    mode: source.strategy,
    folder: `prose/${source.key}`,
    articles: result.articles.length,
    inventory_urls: result.inventory.length,
    dispositions,
    discovery_errors: result.discoveryErrors,
    updated_at: utcnow(),
    datasets: out.datasets,
  };
}

const BLOCKED_REASON =
  /403|429|too many requests|rate limit|robots|anti-bot|unusual activity|access interstitial|forbidden|timeout|timed out|blocked/i;

function failureReason(reason: string | null): string {
  return (reason ?? "Unknown failure").replace(/\s*https?:\/\/\S+$/, "").trim();
}

/**
 * Record discovered URLs that could not be scraped, grouped by source and reason.
 * `blocked` marks rate limits, access interstitials and timeouts that may clear later.
 */
export async function writeProseFailures(sources: ProseSource[], root = DATA_DIR): Promise<void> {
  const hosts: Record<string, unknown>[] = [];
  for (const source of sources) {
    const folder = path.join(root, `prose/${source.key}`);
    let coverage: Record<string, unknown> = {};
    try {
      coverage = object(JSON.parse(await readFile(path.join(folder, "_coverage.json"), "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    let inventory: unknown;
    try {
      inventory = await readChunkedArray(root, `prose/${source.key}/_inventory.json`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      hosts.push({
        subcategory: source.key,
        host: source.host,
        status: "not_collected",
        articles: 0,
        failed: 0,
        unavailable: 0,
        blocked: false,
        reasons: [{ reason: "No inventory produced", http_status: null, count: 0 }],
        discovery_errors: [],
        sample_urls: [`https://${source.host}/`],
      });
      continue;
    }
    if (!Array.isArray(inventory)) throw new Error(`Prose inventory must be an array: ${source.key}`);
    const failures = inventory
      .map((entry) => object(entry))
      .filter((entry) => entry.status === "failed" || entry.status === "unavailable");
    const discoveryErrors = Array.isArray(coverage.discovery_errors)
      ? coverage.discovery_errors.map((entry) => string(entry))
      : [];
    if (!failures.length && !discoveryErrors.length) continue;

    const groups = new Map<string, { reason: string; http_status: number | null; count: number }>();
    for (const entry of failures) {
      const reason = failureReason(entry.reason === null ? null : string(entry.reason));
      const status = typeof entry.http_status === "number" ? entry.http_status : null;
      const key = `${status ?? ""}|${reason}`;
      const group = groups.get(key) ?? { reason, http_status: status, count: 0 };
      group.count++;
      groups.set(key, group);
    }
    const blocked =
      failures.some(
        (entry) =>
          entry.http_status === 403 || entry.http_status === 429 || BLOCKED_REASON.test(String(entry.reason ?? "")),
      ) || discoveryErrors.some((error) => BLOCKED_REASON.test(error));

    hosts.push({
      subcategory: source.key,
      host: source.host,
      status: typeof coverage.status === "string" ? coverage.status : "not_collected",
      articles: typeof coverage.articles === "number" ? coverage.articles : 0,
      failed: failures.filter((entry) => entry.status === "failed").length,
      unavailable: failures.filter((entry) => entry.status === "unavailable").length,
      blocked,
      reasons: [...groups.values()].sort((a, b) => b.count - a.count),
      discovery_errors: discoveryErrors,
      sample_urls: failures.slice(0, 10).map((entry) => string(entry.url)),
    });
  }
  await new Output("prose", root).json("_failures.json", {
    category: "prose",
    generated_at: utcnow(),
    campus_scope: "UBC Vancouver and shared UBC-wide sources",
    how_to_read:
      "One row per source with discovered URLs that could not be scraped. `blocked` marks rate limits, access interstitials, robots restrictions and timeouts; `reasons` groups failures by HTTP status and message. `sample_urls` lists the first affected URLs.",
    hosts,
  });
}

/** Each prose manifest chunk stays at or below this many bytes (10 MB decimal). */
export const MANIFEST_CHUNK_BYTES = CHUNK_BYTES;
const MANIFEST_CHUNK_NAME = /^_manifest\.(\d{3})\.json$/;

interface ProseManifest {
  category: unknown;
  generated_at: unknown;
  format: unknown;
  campus_scope: unknown;
  subcategories: Record<string, unknown>;
}

function manifestName(part: number): string {
  return `_manifest.${String(part).padStart(3, "0")}.json`;
}

function manifestPayload(
  header: Record<string, unknown>,
  entries: Array<[string, unknown]>,
  part: number,
  parts: number,
): Record<string, unknown> {
  return { ...header, part, parts, subcategories: Object.fromEntries(entries) };
}

function splitManifest(
  header: Record<string, unknown>,
  entries: Array<[string, unknown]>,
): Array<Array<[string, unknown]>> {
  return splitRecordEntries(header, "subcategories", entries, MANIFEST_CHUNK_BYTES, "Prose manifest", true);
}

/** Read and merge numbered prose manifest chunks once, rejecting gaps, duplicates or mixed headers. */
async function readProseManifestOnce(root: string): Promise<ProseManifest> {
  const folder = path.join(root, "prose");
  const names = (await readdir(folder)).filter((name) => MANIFEST_CHUNK_NAME.test(name)).sort();
  if (!names.length) throw new Error(`Missing prose manifest chunks under ${folder}`);
  if (names.some((name, index) => name !== manifestName(index + 1)))
    throw new Error(`Prose manifest chunks are not numbered consecutively: ${names.join(", ")}`);
  const subcategories: Record<string, unknown> = {};
  let header: Record<string, unknown> | null = null;
  for (const [index, name] of names.entries()) {
    const chunk = object(JSON.parse(await readFile(path.join(folder, name), "utf8")));
    if (chunk.part !== index + 1 || chunk.parts !== names.length)
      throw new Error(`Unexpected prose manifest part numbers in ${name}`);
    const fields = {
      category: chunk.category,
      generated_at: chunk.generated_at,
      format: chunk.format,
      campus_scope: chunk.campus_scope,
    };
    if (header === null) header = fields;
    else if (Object.entries(fields).some(([key, value]) => header![key] !== value))
      throw new Error(`Prose manifest chunks disagree in ${name}`);
    for (const [key, value] of Object.entries(object(chunk.subcategories))) {
      if (Object.hasOwn(subcategories, key)) throw new Error(`Duplicate prose manifest subcategory: ${key}`);
      subcategories[key] = value;
    }
  }
  if (header === null) throw new Error(`Missing prose manifest header under ${folder}`);
  return {
    category: header["category"],
    generated_at: header["generated_at"],
    format: header["format"],
    campus_scope: header["campus_scope"],
    subcategories,
  };
}

/**
 * Read the prose manifest, retrying a read that a parallel run rewrites under it. A run writes its
 * chunks and then removes the ones a smaller manifest no longer uses, so a reader can list a chunk
 * that has gone by the time it opens it, or a set that is still being written. A gap that stays is
 * still an error.
 */
export async function readProseManifest(
  root = DATA_DIR,
  options: { attempts?: number; waitMs?: number } = {},
): Promise<ProseManifest> {
  const attempts = Math.max(1, options.attempts ?? 4);
  const waitMs = options.waitMs ?? 50;
  for (let attempt = 1; ; attempt++) {
    try {
      return await readProseManifestOnce(root);
    } catch (error) {
      const raced =
        /ENOENT|not numbered consecutively|Unexpected prose manifest part numbers|Missing prose manifest/.test(
          String((error as Error)?.message),
        );
      if (!raced || attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}

async function writeProseManifest(manifest: ProseManifest, root: string): Promise<void> {
  const header = {
    category: manifest.category,
    generated_at: manifest.generated_at,
    format: manifest.format,
    campus_scope: manifest.campus_scope,
  };
  const entries = Object.entries(manifest.subcategories);
  // An index with no collected source still writes one empty chunk, so readers never see a gap.
  const groups = entries.length ? splitManifest(header, entries) : [[]];
  const out = new Output("prose", root);
  const written = new Set<string>();
  for (const [index, entries] of groups.entries()) {
    const name = manifestName(index + 1);
    await out.json(name, manifestPayload(header, entries, index + 1, groups.length));
    written.add(name);
  }
  for (const name of await readdir(path.join(root, "prose"))) {
    if ((name === "_manifest.json" || MANIFEST_CHUNK_NAME.test(name)) && !written.has(name))
      await rm(path.join(root, "prose", name));
  }
}

/**
 * Read the summaries already written by completed sources, so a run can rebuild the index before
 * or after collecting and an interrupted crawl never leaves the manifest behind the folders.
 */
export async function readProseSummaries(
  sources: ProseSource[],
  root = DATA_DIR,
): Promise<Map<string, ProseCategorySummary>> {
  const summaries = new Map<string, ProseCategorySummary>();
  for (const source of sources) {
    let coverage: Record<string, unknown>;
    try {
      coverage = object(JSON.parse(await readFile(path.join(root, `prose/${source.key}/_coverage.json`), "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      continue;
    }
    const status = coverage.status;
    if (
      status !== "complete" &&
      status !== "complete_with_unavailable" &&
      status !== "complete_with_failures" &&
      status !== "bounded" &&
      status !== "partial"
    )
      continue;
    const stored = object(coverage.dispositions);
    const dispositions = dispositionCounts(stored);
    if (INVENTORY_STATUSES.some((status) => stored[status] !== dispositions[status]))
      await writeCoverage(path.join(root, `prose/${source.key}/_coverage.json`), {
        ...coverage,
        dispositions,
      });
    const siteName = string(coverage.site_name) || null;
    summaries.set(source.key, {
      title: siteName ?? source.title,
      site_name: siteName,
      status,
      mode: string(coverage.mode) || source.strategy,
      folder: `prose/${source.key}`,
      articles: typeof coverage.articles === "number" ? coverage.articles : 0,
      inventory_urls: typeof coverage.inventory_urls === "number" ? coverage.inventory_urls : 0,
      dispositions,
      discovery_errors: Array.isArray(coverage.discovery_errors)
        ? coverage.discovery_errors.map((entry) => string(entry))
        : [],
      updated_at: utcnow(),
      datasets: [],
    });
  }
  return summaries;
}

/**
 * Records a source that the host tier keeps out of the crawl. The coverage entry carries the tier's
 * concrete reason, so the source is settled without pretending that pages were fetched.
 */
export async function recordSkippedSource(source: ProseSource, reason: string, root = DATA_DIR): Promise<void> {
  const folder = path.join(root, "prose", source.key);
  await mkdir(folder, { recursive: true });
  const coveragePath = path.join(folder, "_coverage.json");
  let existing: Record<string, unknown> = {};
  try {
    existing = object(JSON.parse(await readFile(coveragePath, "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    await writeFile(path.join(folder, "articles.json"), "[]\n", { mode: 0o600 });
    await writeFile(path.join(folder, "_inventory.json"), "[]\n", { mode: 0o600 });
  }
  const note = `Host tier keeps this source out of the combined crawl: ${reason}`;
  const notes = Array.isArray(existing.discovery_notes) ? existing.discovery_notes : [];
  await writeCoverage(coveragePath, {
    source: source.key,
    status: existing.status ?? "complete_with_unavailable",
    mode: source.strategy,
    pipeline: PROSE_PIPELINE,
    format: "markdown",
    inventory_urls: existing.inventory_urls ?? 0,
    articles: existing.articles ?? 0,
    dispositions: existing.dispositions ?? {
      collected: 0,
      excluded: 0,
      unavailable: 0,
      failed: 0,
      duplicate: 0,
      no_prose: 0,
      deferred: 0,
    },
    discovery_errors: existing.discovery_errors ?? [],
    discovery_notes: [...new Set([...notes.map(String), note])],
    definitions: existing.definitions ?? {},
  });
}

export async function writeProseIndex(
  sources: ProseSource[],
  updated: Map<string, ProseCategorySummary>,
  root = DATA_DIR,
): Promise<void> {
  // A source without coverage has no result to index: dead and off-topic hosts stay in the host
  // tier index, which records why they are not crawled, instead of an empty prose folder here.
  const indexed = sources.filter((source) => updated.has(source.key));
  let previous: Record<string, unknown> = {};
  try {
    previous = (await readProseManifest(root)).subcategories;
  } catch {}
  const subcategories = Object.fromEntries(
    indexed.map((source) => {
      const prior = object(previous[source.key] ?? {});
      const base = Object.keys(prior).length
        ? prior
        : {
            title: source.title,
            status: "not_collected",
            mode: source.strategy,
            folder: `prose/${source.key}`,
          };
      const current = updated.get(source.key);
      const merged = current ? { ...base, ...current } : base;
      return [source.key, merged];
    }),
  );
  // A source keeps the name its homepage title gave during collection; a run that did not reach it
  // keeps the name already indexed, and without any the declared title stays the display title.
  const siteName = (key: string): string | null => string(object(subcategories[key]).site_name) || null;
  for (const [key, summary] of Object.entries(subcategories)) {
    const row = object(summary);
    if (updated.has(key)) row.title = siteName(key) ?? string(row.title) ?? key;
  }
  const at = utcnow();
  await writeProseManifest(
    {
      category: "prose",
      generated_at: at,
      format: "markdown",
      campus_scope: "UBC Vancouver and shared UBC-wide sources",
      subcategories,
    },
    root,
  );
  const out = new Output("prose", root);
  await out.json("_catalog.json", {
    category: "prose",
    generated_at: at,
    how_to_read:
      "All prose lives below prose/<subcategory>/. Read articles.json (array) and the Markdown body each row's markdown_id names under markdown/. Structured source tables use separate groups. Check _coverage.json and _inventory.json before claiming completeness.",
    tables: indexed.map((source) => {
      const summary = object(subcategories[source.key]);
      return {
        subcategory: source.key,
        title: siteName(source.key) ?? string(summary.title) ?? source.title,
        status: summary.status,
        records: summary.articles ?? null,
        json: `prose/${source.key}/articles.json`,
        inventory: `prose/${source.key}/_inventory.json`,
        coverage: `prose/${source.key}/_coverage.json`,
      };
    }),
  });
  await writeProseFailures(indexed, root);
  await writeSignInBlacklist(indexed, root);
  // The name map is a lookup for readers; the coverage files hold the captured names, so it can be
  // rebuilt from them without the crawl cache that first read the titles.
  const hosts = Object.fromEntries(
    indexed
      .flatMap((source) => {
        const name = siteName(source.key);
        return name ? [[source.key, name] as const] : [];
      })
      .sort(([left], [right]) => left.localeCompare(right, "en")),
  );
  // Names of sources this run did not touch live in `subcategories` already, so the map keeps them.
  await writeFile(
    path.join(root, "prose/_site-names.json"),
    `${JSON.stringify(
      {
        category: "prose",
        generated_at: at,
        how_to_read:
          "One display name per prose source, read from its homepage title during collection. The manifest and catalog carry it as the source title; a source without a name falls back to its declared title.",
        hosts,
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );
}
