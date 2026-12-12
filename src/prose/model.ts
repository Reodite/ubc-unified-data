import { createHash } from "node:crypto";
import { plainText } from "../documents/source.ts";
import { publicUbcUrl } from "./client.ts";
import { toSafeMarkdown } from "./markdown.ts";
import type { ProseAudience } from "./scope.ts";
import { secureUbcLink } from "./urls.ts";

export const PROSE_CAMPUSES = ["vancouver", "okanagan"] as const;

export type ProseCampus = (typeof PROSE_CAMPUSES)[number] | null;

export interface ProseSource {
  key: string;
  title: string;
  host: string;
  campus: ProseCampus;
  /** "auto" exhausts every discovery strategy; "links" crawls only the declared roots. */
  strategy: "wordpress" | "drupal" | "sitemap" | "links" | "mirror" | "auto";
  /** Defaults to undergraduate_and_shared for curated student sources. */
  audience?: ProseAudience;
  roots?: string[];
  /** Follow in-page links beyond discovered inventories; defaults to true. */
  followLinks?: boolean;
  /** Declared host no longer serves its own prose; the note names where its content lives instead. */
  retired?: string;
  /** Exact paths whose nonzero page query survives a canonical that omits it. */
  preservePage?: readonly string[];
  wordpressTypes?: string[];
  drupalTypes?: string[];
  sitemaps?: string[];
  scope: (url: string, title?: string, recordType?: string) => string | null;
  selectors?: string[];
  strictSelectors?: boolean;
  exclusions?: string[];
}

export interface ArticleInput {
  url: string;
  title: string;
  html: string;
  upstreamId?: string | number;
  apiUrl?: string | null;
  sourceModifiedAt?: string | null;
  retrievedAt: string;
  sourceRecords?: Array<{ path: string; id: string | number | null }>;
  warnings?: string[];
}

export interface ProseArticle extends Record<string, unknown> {
  id: string;
  category: "prose";
  subcategory: string;
  source_id: string;
  source_url: string;
  api_url: string | null;
  upstream_id: string | number | null;
  title: string;
  /** Body text held in memory during a run; a stored row carries only `markdown_id`. */
  content_markdown?: string;
  content_sha256: string;
  /** File name of the standalone Markdown body under this source's `markdown/` folder. */
  markdown_id: string;
  campus: ProseCampus;
  audience: ProseAudience;
  source_modified_at: string | null;
  retrieved_at: string;
  source_records: Array<{ path: string; id: string | number | null }>;
  links: Array<{ text: string; url: string }>;
  warnings: string[];
}

export type InventoryStatus =
  "collected" | "excluded" | "unavailable" | "failed" | "duplicate" | "no_prose" | "deferred";

export interface InventoryEntry extends Record<string, unknown> {
  url: string;
  discovered_by: string[];
  source_modified_at: string | null;
  status: InventoryStatus;
  reason: string | null;
  article_id: string | null;
  resolved_url?: string;
  http_status?: number | null;
}

export interface DiscoveryEntry {
  url: string;
  discoveredBy: string[];
  modified: string | null;
  upstreamId?: string | number;
  title?: string;
  html?: string;
  apiUrl?: string;
  retrievedAt?: string;
  protected?: boolean;
  recordType?: string;
}

export interface CollectionResult {
  source: string;
  /** Display name the source's homepage title gave, when the crawl read one. */
  site_name?: string | null;
  articles: ProseArticle[];
  inventory: InventoryEntry[];
  discoveryErrors: string[];
  discoveryNotes: string[];
  budget?: { pages: number; seconds: number; limit_pages: number | null; limit_seconds: number };
  /** Inventory rows kept from the earlier run for URLs this run did not fetch. */
  retained?: number;
}

export function urlKey(value: string): string {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password)
    throw new Error(`Invalid article inventory URL: ${value}`);
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  url.searchParams.sort();
  return url.href;
}

export function contentHash(title: string, markdown: string): string {
  return createHash("sha256").update(`${title}\n${markdown}`).digest("hex");
}

/** File name of the standalone Markdown body that holds an article's text. */
export function markdownId(id: string): string {
  return `${createHash("sha256").update(id).digest("hex")}.md`;
}

export function makeArticle(source: ProseSource, input: ArticleInput): ProseArticle | null {
  const sourceUrl = publicUbcUrl(secureUbcLink(input.url));
  const title = plainText(input.title);
  if (!title) throw new Error(`Article has no title: ${sourceUrl}`);
  if (!Number.isFinite(Date.parse(input.retrievedAt))) throw new Error(`Invalid retrieval time: ${sourceUrl}`);
  const converted = toSafeMarkdown(input.html, sourceUrl);
  if (!converted.markdown.trim()) return null;
  const baseIdentity = input.upstreamId ?? createHash("sha256").update(urlKey(sourceUrl)).digest("hex").slice(0, 24);
  const listingPage = new URL(sourceUrl).searchParams.get("page");
  const identity = listingPage && listingPage !== "0" ? `${baseIdentity}-page-${listingPage}` : baseIdentity;
  const id = `prose:${source.key}:${identity}`;
  return {
    id,
    category: "prose",
    subcategory: source.key,
    source_id: source.key,
    source_url: sourceUrl,
    api_url: input.apiUrl ?? null,
    upstream_id: input.upstreamId ?? null,
    title,
    content_markdown: converted.markdown,
    content_sha256: contentHash(title, converted.markdown),
    markdown_id: markdownId(id),
    campus: source.campus,
    audience: source.audience ?? "undergraduate_and_shared",
    source_modified_at: input.sourceModifiedAt ?? null,
    retrieved_at: input.retrievedAt,
    source_records: input.sourceRecords ?? [],
    links: converted.links,
    warnings: [...new Set([...(input.warnings ?? []), ...converted.warnings])],
  };
}

export function mergeDiscovery(entries: DiscoveryEntry[]): DiscoveryEntry[] {
  const merged = new Map<string, DiscoveryEntry>();
  for (const entry of entries) {
    const key = urlKey(entry.url);
    const previous = merged.get(key);
    if (!previous) merged.set(key, { ...entry, discoveredBy: [...entry.discoveredBy] });
    else {
      merged.set(key, {
        ...previous,
        ...entry,
        discoveredBy: [...new Set([...previous.discoveredBy, ...entry.discoveredBy])],
        modified: entry.modified ?? previous.modified,
      });
    }
  }
  return [...merged.values()].sort((a, b) => a.url.localeCompare(b.url, "en"));
}
