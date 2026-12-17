import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { DEFAULT_SOURCE_BUDGET, type SourceBudget } from "./budget.ts";
import { collectHost } from "./crawl.ts";
import { writeDocumentsIndex } from "./documents-index.ts";
import type { FetchClient } from "./fetch.ts";
import { collectMirroredSource, MIRROR_HOST_SOURCES } from "./mirrors.ts";
import type { CollectionResult, HostSource } from "./model.ts";
import { assertExternalPath, DEFAULT_EXTERNAL_ROOT } from "./paths.ts";
import { retainEarlierSource } from "./retain.ts";
import { SCRAPE_PIPELINE, writeHost, type HostSummary } from "./write.ts";

export interface ScrapeResult {
  summaries: Map<string, HostSummary>;
  failures: number;
}

function scrapeCacheDir(): string {
  return assertExternalPath(path.join(DEFAULT_EXTERNAL_ROOT, "state/scrape/cache"));
}

export async function prepareScrapeCache(): Promise<string> {
  const directory = scrapeCacheDir();
  await mkdir(directory, { recursive: true, mode: 0o700 });
  return directory;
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

/**
 * Sources whose coverage was not written by the combined crawl, cheapest inventory first, so a
 * resumed run adds whole hosts quickly and leaves the largest sites for the end.
 */
export async function pendingHostSources(sources: HostSource[], root = DATA_DIR): Promise<HostSource[]> {
  const pending: Array<{ source: HostSource; size: number }> = [];
  for (const source of sources) {
    try {
      const coverage = JSON.parse(
        await readFile(path.join(root, "documents", source.host, "_coverage.json"), "utf8"),
      ) as { pipeline?: unknown; status?: unknown; inventory_urls?: unknown };
      // Only a settled run is final; an interrupted or budget-ended source is retried.
      if (coverage.pipeline === SCRAPE_PIPELINE && coverage.status !== "partial" && coverage.status !== "bounded")
        continue;
      const size = typeof coverage.inventory_urls === "number" ? coverage.inventory_urls : 0;
      pending.push({ source, size });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      pending.push({ source, size: 0 });
    }
  }
  return pending.sort((a, b) => a.size - b.size).map((entry) => entry.source);
}

/** Collect selected hosts and write each host folder. */
export async function scrapeHosts(
  selected: HostSource[],
  client: FetchClient,
  options: {
    workers?: number;
    fillMissing?: boolean;
    budget?: SourceBudget;
    log?: (message: string) => void;
    /** Checked between hosts so a stopped run finishes the current host and writes it. */
    stop?: () => boolean;
  } = {},
): Promise<ScrapeResult> {
  const log = options.log ?? console.log;
  const summaries = new Map<string, HostSummary>();
  let next = 0;
  let failures = 0;
  const worker = async () => {
    for (;;) {
      if (options.stop?.()) return;
      const source = selected[next++];
      if (!source) return;
      log(`START ${source.host}`);
      let result: CollectionResult;
      try {
        if (source.strategy === "mirror") {
          const definition = MIRROR_HOST_SOURCES.find((item) => item.source.host === source.host)!;
          result = await collectMirroredSource(definition, client, DATA_DIR, options.fillMissing ?? true);
        } else {
          result = await collectHost(source, client, log, options.budget ?? DEFAULT_SOURCE_BUDGET);
        }
      } catch (error) {
        result = {
          source: source.host,
          articles: [],
          inventory: [],
          discoveryErrors: [String(error)],
          discoveryNotes: [],
        };
      }
      const retained = await retainEarlierSource(source, result);
      if (retained) log(`${source.host}: kept ${retained} rows an earlier run collected`);
      const summary = await writeHost(source, result);
      summaries.set(source.host, summary);
      if (summary.status === "partial") failures++;
      log(
        `DONE ${source.host}: ${summary.articles} articles, ${summary.inventory_urls} inventoried URLs, ${summary.status}`,
      );
    }
  };
  await Promise.all(Array.from({ length: Math.min(options.workers ?? 3, selected.length) }, worker));
  if (summaries.size > 0) await writeDocumentsIndex();
  return { summaries, failures };
}

/** Keep the request journal outside the repository beside the response cache. */
export async function writeRequestJournal(client: FetchClient, cacheDir: string): Promise<void> {
  await writeFile(path.join(cacheDir, "last-run-requests.json"), JSON.stringify(client.journal, null, 2), {
    mode: 0o600,
  });
}
