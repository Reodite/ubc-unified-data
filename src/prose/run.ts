import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { assertExternalPath, DEFAULT_EXTERNAL_ROOT } from "../host-crawl/paths.ts";
import { DEFAULT_SOURCE_BUDGET, type SourceBudget } from "./budget.ts";
import type { ProseClient } from "./client.ts";
import { collectLiveSource } from "./collect.ts";
import { assertPublishedHosts, type PublishedHost } from "./faculty.ts";
import { collectMirroredSource, MIRROR_PROSE_SOURCES } from "./mirrors.ts";
import type { CollectionResult, ProseSource } from "./model.ts";
import {
  PROSE_PIPELINE,
  readProseSummaries,
  writeProseCategory,
  writeProseIndex,
  type ProseCategorySummary,
} from "./output.ts";
import { retainEarlierSource } from "./retain.ts";

export interface ProseScrapeResult {
  summaries: Map<string, ProseCategorySummary>;
  failures: number;
}

function proseCacheDir(): string {
  return assertExternalPath(path.join(DEFAULT_EXTERNAL_ROOT, "state/source-prose/cache"));
}

export async function prepareProseCache(): Promise<string> {
  const directory = proseCacheDir();
  await mkdir(directory, { recursive: true, mode: 0o700 });
  return directory;
}

/** Published faculty hosts extend the curated corpus; an uncollected registry is an empty extension. */
export async function readPublishedHosts(): Promise<PublishedHost[]> {
  try {
    return assertPublishedHosts(JSON.parse(await readFile(path.join(DATA_DIR, "official-hosts.json"), "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/**
 * Restrict a run to the named hosts. An empty list keeps every source; a name outside the collected
 * sources is an error so a typo cannot silently skip work.
 */
export function narrowToHosts<T extends { host: string }>(sources: readonly T[], hosts: readonly string[]): T[] {
  const wanted = hosts.map((host) => host.trim().toLowerCase().replace(/\.$/, "")).filter(Boolean);
  if (!wanted.length) return [...sources];
  const available = new Set(sources.map((source) => source.host));
  const unknown = wanted.filter((host) => !available.has(host));
  if (unknown.length) throw new Error(`Hosts are not selected for this run: ${unknown.join(", ")}`);
  const keep = new Set(wanted);
  return sources.filter((source) => keep.has(source.host));
}

/** Collect the selected sources, write each category, and refresh the shared prose index. */
/**
 * Sources whose coverage was not written by the combined pipeline, cheapest inventory first, so a
 * resumed run adds whole hosts quickly and leaves the largest sites for the end.
 */
export async function pendingProseSources(sources: ProseSource[], root = DATA_DIR): Promise<ProseSource[]> {
  const pending: Array<{ source: ProseSource; size: number }> = [];
  for (const source of sources) {
    try {
      const coverage = JSON.parse(await readFile(path.join(root, "prose", source.key, "_coverage.json"), "utf8"));
      // Only a settled run is final; an interrupted or budget-ended source is retried.
      if (coverage?.pipeline === PROSE_PIPELINE && coverage?.status !== "partial" && coverage?.status !== "bounded")
        continue;
      const size = typeof coverage?.inventory_urls === "number" ? coverage.inventory_urls : 0;
      pending.push({ source, size });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      pending.push({ source, size: 0 });
    }
  }
  return pending.sort((a, b) => a.size - b.size).map((entry) => entry.source);
}

export async function scrapeProseSources(
  sources: ProseSource[],
  selected: ProseSource[],
  client: ProseClient,
  options: {
    workers?: number;
    fillMissing?: boolean;
    budget?: SourceBudget;
    log?: (message: string) => void;
    /** Checked between sources so an interrupted run finishes the current host and writes its index. */
    stop?: () => boolean;
  } = {},
): Promise<ProseScrapeResult> {
  const log = options.log ?? console.log;
  const summaries = new Map<string, ProseCategorySummary>();
  let next = 0;
  let failures = 0;
  await writeProseIndex(sources, await readProseSummaries(sources));
  const worker = async () => {
    for (;;) {
      if (options.stop?.()) return;
      const source = selected[next++];
      if (!source) return;
      log(`START ${source.key}`);
      let result: CollectionResult;
      try {
        if (source.strategy === "mirror") {
          const definition = MIRROR_PROSE_SOURCES.find((item) => item.source.key === source.key)!;
          result = await collectMirroredSource(definition, client, DATA_DIR, options.fillMissing ?? true);
        } else {
          result = await collectLiveSource(source, client, log, options.budget ?? DEFAULT_SOURCE_BUDGET);
        }
      } catch (error) {
        result = {
          source: source.key,
          articles: [],
          inventory: [],
          discoveryErrors: [String(error)],
          discoveryNotes: [],
        };
      }
      const retained = await retainEarlierSource(source, result);
      if (retained) log(`${source.key}: kept ${retained} rows an earlier run collected`);
      const summary = await writeProseCategory(source, result);
      summaries.set(source.key, summary);
      if (summary.status === "partial") failures++;
      log(
        `DONE ${source.key}: ${summary.articles} articles, ${summary.inventory_urls} inventoried URLs, ${summary.status}`,
      );
    }
  };
  await Promise.all(Array.from({ length: Math.min(options.workers ?? 3, selected.length) }, worker));
  await writeProseIndex(sources, summaries);
  return { summaries, failures };
}

/** Keep the request journal outside the repository beside the response cache. */
export async function writeRequestJournal(client: ProseClient, cacheDir: string): Promise<void> {
  await writeFile(path.join(cacheDir, "last-run-requests.json"), JSON.stringify(client.journal, null, 2), {
    mode: 0o600,
  });
}
