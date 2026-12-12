import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { normalizeHost } from "../host-crawl/urls.ts";
import { OFF_TOPIC_HOSTS } from "./off-topic-hosts.ts";

/** How a known host is crawled: direct HTTP, rendered browser, or not at all. */
export const HOST_TIERS = ["http", "browser", "dead"] as const;
export type HostTier = (typeof HOST_TIERS)[number];

/** The tiers the two scrape scripts consume; `dead` hosts are recorded but never crawled. */
export const SCRAPE_CATEGORIES = ["http", "browser"] as const;
export type ScrapeCategory = (typeof SCRAPE_CATEGORIES)[number];

/** Whether a probe or a crawl settled the record; a crawl sees the corpus a probe cannot. */
export type HostTierObserver = "probe" | "crawl";

export interface HostTierRecord {
  host: string;
  reason: string;
  evidence: string;
  http_status: number | null;
  rendered_status: number | null;
  observed_by: HostTierObserver;
  checked_at: string;
}

export interface HostTierIndex {
  generated_at: string;
  http: string[];
  browser: HostTierRecord[];
  dead: HostTierRecord[];
}

const TIER_FILE = "prose/_host-tiers.json";

function iso(value: unknown, field: string): string {
  const text = typeof value === "string" ? value : "";
  if (!text || !Number.isFinite(Date.parse(text))) throw new Error(`Host tier ${field} must be an ISO timestamp`);
  return text;
}

function httpStatus(value: unknown, field: string): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 100 || value > 599)
    throw new Error(`Host tier ${field} must be an HTTP status or null`);
  return value;
}

function tierRecord(value: unknown): HostTierRecord {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Host tier record must be an object");
  const row = value as Record<string, unknown>;
  const host = row.host;
  if (typeof host !== "string" || normalizeHost(host) !== host)
    throw new Error(`Host tier record needs a normalized host: ${String(host)}`);
  const reason = typeof row.reason === "string" ? row.reason.trim() : "";
  if (!reason) throw new Error(`Host tier record needs a reason: ${host}`);
  const evidence = typeof row.evidence === "string" ? row.evidence : "";
  if (!/^https:\/\//.test(evidence)) throw new Error(`Host tier record needs HTTPS evidence: ${host}`);
  const observer = row.observed_by ?? "probe";
  if (observer !== "probe" && observer !== "crawl")
    throw new Error(`Host tier observed_by must be probe or crawl: ${host}`);
  return {
    host,
    reason,
    evidence,
    http_status: httpStatus(row.http_status, `http_status for ${host}`),
    rendered_status: httpStatus(row.rendered_status, `rendered_status for ${host}`),
    observed_by: observer,
    checked_at: iso(row.checked_at, `checked_at for ${host}`),
  };
}

/** Record a host a crawl could not collect; the reason names what the crawl saw. */
export function deadByCrawl(
  host: string,
  reason: string,
  evidence: string,
  checkedAt: string,
  httpStatus: number | null = null,
): HostTierRecord {
  return {
    host,
    reason,
    evidence,
    http_status: httpStatus,
    rendered_status: null,
    observed_by: "crawl",
    checked_at: checkedAt,
  };
}

/** Dead hosts a crawl settled; a probe keeps these instead of reclassifying them from transport alone. */
export function crawlSettledDead(index: HostTierIndex): ReadonlyMap<string, HostTierRecord> {
  return new Map(index.dead.filter((record) => record.observed_by === "crawl").map((record) => [record.host, record]));
}

function ascending(values: readonly string[], field: string): void {
  for (let index = 1; index < values.length; index++)
    if (values[index - 1]! >= values[index]!) throw new Error(`Host tier ${field} must be sorted and unique`);
}

/** Validate a saved index; a host belongs to exactly one of the three tiers. */
export function parseHostTierIndex(value: unknown): HostTierIndex {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Host tier index must be an object");
  const row = value as Record<string, unknown>;
  if (!Array.isArray(row.http) || !Array.isArray(row.browser) || !Array.isArray(row.dead))
    throw new Error("Host tier index must contain http, browser and dead arrays");
  const seen = new Set<string>();
  const http = row.http.map((item) => {
    const host = typeof item === "string" ? item : "";
    if (!host || normalizeHost(host) !== host) throw new Error(`HTTP tier needs a normalized host: ${String(item)}`);
    if (seen.has(host)) throw new Error(`Host appears in more than one tier: ${host}`);
    seen.add(host);
    return host;
  });
  const browser = row.browser.map(tierRecord);
  const dead = row.dead.map(tierRecord);
  for (const record of [...browser, ...dead]) {
    if (seen.has(record.host)) throw new Error(`Host appears in more than one tier: ${record.host}`);
    seen.add(record.host);
  }
  ascending(http, "http list");
  ascending(
    browser.map((record) => record.host),
    "browser list",
  );
  ascending(
    dead.map((record) => record.host),
    "dead list",
  );
  return { generated_at: iso(row.generated_at, "generated_at"), http, browser, dead };
}

export async function readHostTierIndex(root = DATA_DIR): Promise<HostTierIndex> {
  return parseHostTierIndex(JSON.parse(await readFile(path.join(root, TIER_FILE), "utf8")));
}

export async function writeHostTierIndex(index: HostTierIndex, root = DATA_DIR): Promise<HostTierIndex> {
  const offTopic = new Set(Object.keys(OFF_TOPIC_HOSTS));
  const canonical = parseHostTierIndex({
    generated_at: index.generated_at,
    http: [...index.http].filter((host) => !offTopic.has(host)).sort(),
    browser: [...index.browser]
      .filter((record) => !offTopic.has(record.host))
      .sort((a, b) => (a.host < b.host ? -1 : a.host > b.host ? 1 : 0)),
    dead: [...index.dead]
      .filter((record) => !offTopic.has(record.host))
      .sort((a, b) => (a.host < b.host ? -1 : a.host > b.host ? 1 : 0)),
  });
  await writeFile(path.join(root, TIER_FILE), `${JSON.stringify(canonical, null, 2)}\n`, "utf8");
  return canonical;
}

export function tierLookup(index: HostTierIndex): ReadonlyMap<string, HostTier> {
  const tiers = new Map<string, HostTier>();
  // Off-topic hosts are classified by the reviewed list, not by the crawl index, so a fresh
  // index never needs to carry them and a stale entry cannot resurrect them.
  for (const host of Object.keys(OFF_TOPIC_HOSTS)) tiers.set(host, "dead");
  for (const host of index.http) if (!OFF_TOPIC_HOSTS[host]) tiers.set(host, "http");
  for (const record of index.browser) if (!OFF_TOPIC_HOSTS[record.host]) tiers.set(record.host, "browser");
  for (const record of index.dead) if (!OFF_TOPIC_HOSTS[record.host]) tiers.set(record.host, "dead");
  return tiers;
}

/** Hosts the index has not classified; a new registration must be probed before it can be scraped. */
export function unclassifiedHosts(hostnames: readonly string[], index: HostTierIndex): string[] {
  const tiers = tierLookup(index);
  return [...new Set(hostnames.map(normalizeHost))].filter((host) => !tiers.has(host)).sort();
}

/** Fail before any request when the saved index does not cover every host a run would crawl. */
export function assertHostTiers(index: HostTierIndex, hostnames: readonly string[]): void {
  const missing = unclassifiedHosts(hostnames, index);
  if (missing.length)
    throw new Error(
      `Hosts are missing from ${TIER_FILE}; run "npm run probe:hosts": ${missing.slice(0, 10).join(", ")}${missing.length > 10 ? ` (+${missing.length - 10} more)` : ""}`,
    );
}

/** Select one scrape category's sources; dead hosts are excluded because both scripts skip them. */
export function sourcesForTier<T extends { host: string }>(
  sources: readonly T[],
  category: ScrapeCategory,
  index: HostTierIndex,
): T[] {
  const tiers = tierLookup(index);
  return sources.filter((source) => tiers.get(normalizeHost(source.host)) === category);
}
