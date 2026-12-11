import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { Stealthpanda } from "../core/stealthpanda.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { normalizeHost } from "../host-crawl/urls.ts";
import { sourceBudgetFromEnv } from "../prose/budget.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { assertHostTiers, readHostTierIndex, sourcesForTier } from "../prose/host-tiers.ts";
import { recordSkippedSource } from "../prose/output.ts";
import {
  narrowToHosts,
  pendingProseSources,
  prepareProseCache,
  readPublishedHosts,
  scrapeProseSources,
  writeRequestJournal,
} from "../prose/run.ts";
import { readSignInBlacklist } from "../prose/signin-blacklist.ts";

/** One worker per selected source keeps a pass from running in waves; hosts stay rate-limited. */
const WORKERS = 36;
const MAX_WORKERS = 64;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

/**
 * Scrape every live source with plain HTTP first and a browser retry for pages that fail or carry
 * no server-rendered text. Hosts outside the http and browser tiers are recorded and skipped.
 */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const tiers = await readHostTierIndex();
  assertHostTiers(
    tiers,
    sources.map((source) => source.host),
  );
  const reachable = new Set(
    [...sourcesForTier(sources, "http", tiers), ...sourcesForTier(sources, "browser", tiers)].map(
      (source) => source.key,
    ),
  );
  const named = process.argv.slice(2);
  const reachableSources = sources.filter((source) => reachable.has(source.key));
  const requested = narrowToHosts(reachableSources, named);
  const selected = named.length ? requested : await pendingProseSources(requested);
  const dead = sources.length - reachable.size;
  const deadReasons = new Map(tiers.dead.map((record) => [normalizeHost(record.host), record.reason]));
  for (const source of sources) {
    const reason = deadReasons.get(normalizeHost(source.host));
    if (reason) await recordSkippedSource(source, reason);
  }
  if (!selected.length) {
    console.log("No scrape hosts are registered.");
    return 0;
  }
  const cacheDir = await prepareProseCache();
  const browser = new Stealthpanda({ timeout: TIMEOUT_MS });
  let renderer: ((url: string) => Promise<{ url: string; status: number; html: string }>) | undefined;
  try {
    await browser.websocketUrl();
    renderer = (url) => browser.render(url);
  } catch (error) {
    console.log(`Browser rendering is unavailable, so this run keeps plain HTTP: ${String(error)}`);
  }
  const client = new ProseClient({
    cacheDir,
    minInterval: MINIMUM_INTERVAL_MS,
    timeout: TIMEOUT_MS,
    renderer,
    signInPages: await readSignInBlacklist(),
  });
  console.log(
    `Scraping ${selected.length} hosts under ${path.join(DATA_DIR, "prose")} with plain HTTP and browser escalation`,
  );
  console.log(`${dead} dead hosts are recorded in data/prose/_host-tiers.json and skipped.`);
  if (!named.length && selected.length < requested.length)
    console.log(`${requested.length - selected.length} hosts already carry this pipeline and are skipped.`);
  console.log("Source snapshots are cached for resumption; retrieval timestamps retain their original values.");
  // A stop signal finishes the current host, then writes a consistent index before exit.
  let stopping = false;
  const stop = () => stopping;
  for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.once(signal, () => {
      stopping = true;
      console.log(`${signal} received; finishing the current hosts and writing the index.`);
    });
  const { summaries, failures } = await scrapeProseSources(sources, selected, client, {
    workers: Math.min(MAX_WORKERS, Math.max(WORKERS, selected.length)),
    budget: sourceBudgetFromEnv(),
    stop,
  });
  await writeRequestJournal(client, cacheDir);
  console.log(
    `Scrape complete: ${[...summaries.values()].reduce((sum, item) => sum + item.articles, 0)} articles; ${failures} partial subcategories.`,
  );
  if (stopping) return 130;
  return failures ? 1 : 0;
}

if (import.meta.main) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
