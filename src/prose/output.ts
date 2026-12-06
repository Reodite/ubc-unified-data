import { createHash } from "node:crypto";
import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR, Output, type DatasetInfo } from "../core/output.ts";
import { stringifyJson } from "../core/serialization.ts";
import { utcnow } from "../core/utils.ts";
import { object, string } from "../documents/source.ts";
import { urlKey, type CollectionResult, type InventoryStatus, type ProseSource } from "./model.ts";

export interface ProseCategorySummary extends Record<string, unknown> {
  title: string;
  status: "complete" | "complete_with_unavailable" | "partial" | "not_collected";
  mode: string;
  folder: string;
  articles: number;
  inventory_urls: number;
  dispositions: Record<InventoryStatus, number>;
  discovery_errors: string[];
  updated_at: string;
  datasets: DatasetInfo[];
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
      content_markdown: "Sanitized explanatory prose, without raw HTML tokens or remote image embeddings",
      content_sha256: "SHA-256 of title plus newline plus content_markdown",
      markdown_path: "Standalone Markdown body, relative to the data root; identical to content_markdown",
      source_modified_at: "Publisher/API/sitemap modification time when exposed; null otherwise",
      retrieved_at: "Original retrieval time of the input snapshot, not its conversion time",
      source_records: "References back to preserved structured/mirrored tables",
      warnings: "Source and conversion limitations; complex table layouts are represented as labelled cell lists",
    },
  });
  for (const article of result.articles) {
    const links = references.get(urlKey(article.source_url)) ?? [];
    article.source_records.push(...links);
    const filename = `${createHash("sha256").update(article.id).digest("hex")}.md`;
    article.markdown_path = `prose/${source.key}/markdown/${filename}`;
    await out.raw(`markdown/${filename}`, article.content_markdown, { source: article.source_url });
  }
  await out.table("articles", result.articles, { source: `https://${source.host}/` });
  await out.json("_inventory.json", result.inventory);
  const dispositions: Record<InventoryStatus, number> = {
    collected: 0,
    excluded: 0,
    unavailable: 0,
    failed: 0,
    duplicate: 0,
    no_prose: 0,
  };
  for (const row of result.inventory) dispositions[row.status]++;
  const status =
    result.discoveryErrors.length || dispositions.failed
      ? "partial"
      : dispositions.unavailable
        ? "complete_with_unavailable"
        : "complete";
  await out.json("_coverage.json", {
    source: source.key,
    status,
    mode: source.strategy,
    format: "markdown",
    inventory_urls: result.inventory.length,
    articles: result.articles.length,
    dispositions,
    discovery_errors: result.discoveryErrors,
    discovery_notes: result.discoveryNotes,
    definitions: {
      complete:
        "Declared source inventories and discovered in-scope links are exhausted; not a claim about unlinked pages or the entire UBC web.",
      unavailable:
        "Advertised URL is unavailable after bounded retries, or blocked by access/robots restrictions; the inventory records the reason.",
      no_prose:
        "No explanatory body remained in the retrieved representation; interactive-only material is not reconstructed.",
      mirror:
        "Coverage refers to the existing mirrored article inventory, with its original timestamps; missing bodies may be fetched from their public pages.",
    },
  });
  if (status !== "partial") await out.prune();
  return {
    title: source.title,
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
      inventory = JSON.parse(await readFile(path.join(folder, "_inventory.json"), "utf8"));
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
export const MANIFEST_CHUNK_BYTES = 10_000_000;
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

function manifestBytes(
  header: Record<string, unknown>,
  entries: Array<[string, unknown]>,
  part: number,
  parts: number,
): number {
  return Buffer.byteLength(stringifyJson(manifestPayload(header, entries, part, parts), 2));
}

/** Size one entry as it appears inside a chunk, including its two-space indentation. */
function manifestEntryBytes([key, value]: [string, unknown]): number {
  const text = stringifyJson({ [key]: value }, 2);
  return Buffer.byteLength(text) + 2 * (text.split("\n").length - 1);
}

function splitManifest(
  header: Record<string, unknown>,
  entries: Array<[string, unknown]>,
): Array<Array<[string, unknown]>> {
  const base = manifestBytes(header, [], 1, 1) + 8;
  const groups: Array<Array<[string, unknown]>> = [];
  let group: Array<[string, unknown]> = [];
  let size = base;
  for (const entry of entries) {
    const bytes = manifestEntryBytes(entry);
    if (manifestBytes(header, [entry], 1, 1) > MANIFEST_CHUNK_BYTES)
      throw new Error(`Prose manifest entry ${entry[0]} exceeds ${MANIFEST_CHUNK_BYTES} bytes`);
    if (group.length && size + bytes > MANIFEST_CHUNK_BYTES) {
      groups.push(group);
      group = [];
      size = base;
    }
    group.push(entry);
    size += bytes;
  }
  if (group.length) groups.push(group);
  if (!groups.length) groups.push([]);
  // Estimates ignore per-chunk punctuation, so prove every final chunk before writing.
  for (let index = 0; index < groups.length; index++) {
    while (
      groups[index]!.length > 1 &&
      manifestBytes(header, groups[index]!, index + 1, groups.length) > MANIFEST_CHUNK_BYTES
    ) {
      groups[index + 1] ??= [];
      groups[index + 1]!.unshift(groups[index]!.pop()!);
    }
    if (manifestBytes(header, groups[index]!, index + 1, groups.length) > MANIFEST_CHUNK_BYTES)
      throw new Error(`Could not split prose manifest below ${MANIFEST_CHUNK_BYTES} bytes`);
  }
  return groups;
}

/** Read and merge numbered prose manifest chunks, rejecting gaps, duplicates or mixed headers. */
export async function readProseManifest(root = DATA_DIR): Promise<ProseManifest> {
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

async function writeProseManifest(manifest: ProseManifest, root: string): Promise<void> {
  const header = {
    category: manifest.category,
    generated_at: manifest.generated_at,
    format: manifest.format,
    campus_scope: manifest.campus_scope,
  };
  const groups = splitManifest(header, Object.entries(manifest.subcategories));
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

export async function writeProseIndex(
  sources: ProseSource[],
  updated: Map<string, ProseCategorySummary>,
  root = DATA_DIR,
): Promise<void> {
  let previous: Record<string, unknown> = {};
  try {
    previous = (await readProseManifest(root)).subcategories;
  } catch {}
  const subcategories = Object.fromEntries(
    sources.map((source) => [
      source.key,
      updated.get(source.key) ??
        previous[source.key] ?? {
          title: source.title,
          status: "not_collected",
          mode: source.strategy,
          folder: `prose/${source.key}`,
        },
    ]),
  );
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
      "All prose lives below prose/<subcategory>/. Read articles.json (array), articles.csv (same rows) or each row's markdown_path. Structured source tables use separate groups. Check _coverage.json and _inventory.json before claiming completeness.",
    tables: sources.map((source) => {
      const summary = object(subcategories[source.key]);
      return {
        subcategory: source.key,
        title: source.title,
        status: summary.status,
        records: summary.articles ?? null,
        json: `prose/${source.key}/articles.json`,
        csv: summary.articles ? `prose/${source.key}/articles.csv` : null,
        inventory: `prose/${source.key}/_inventory.json`,
        coverage: `prose/${source.key}/_coverage.json`,
      };
    }),
  });
  await writeProseFailures(sources, root);
}
