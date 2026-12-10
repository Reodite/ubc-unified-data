import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { assertHostTiers, readHostTierIndex, sourcesForTier } from "../prose/host-tiers.ts";
import {
  narrowToHosts,
  prepareProseCache,
  readPublishedHosts,
  scrapeProseSources,
  writeRequestJournal,
} from "../prose/run.ts";
import { readSignInBlacklist } from "../prose/signin-blacklist.ts";

const WORKERS = 3;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

/** Scrape the HTTP tier with ordinary requests, optionally limited to the hosts named on the command line. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const tiers = await readHostTierIndex();
  assertHostTiers(
    tiers,
    sources.map((source) => source.host),
  );
  const tier = sourcesForTier(sources, "http", tiers);
  const selected = narrowToHosts(tier, process.argv.slice(2));
  const dead = sources.length - tier.length - sourcesForTier(sources, "browser", tiers).length;
  if (!selected.length) {
    console.log("No HTTP scrape hosts are registered.");
    return 0;
  }
  const cacheDir = await prepareProseCache();
  const signInPages = await readSignInBlacklist();
  const client = new ProseClient({
    cacheDir,
    signInPages,
    minInterval: MINIMUM_INTERVAL_MS,
    timeout: TIMEOUT_MS,
  });
  console.log(
    `Scraping ${selected.length} HTTP hosts under ${path.join(DATA_DIR, "prose")} (curated and derived faculty sources)`,
  );
  console.log(`${dead} dead hosts are recorded in data/prose/_host-tiers.json and skipped.`);
  console.log("Source snapshots are cached for resumption; retrieval timestamps retain their original values.");
  const { summaries, failures } = await scrapeProseSources(sources, selected, client, { workers: WORKERS });
  await writeRequestJournal(client, cacheDir);
  console.log(
    `HTTP scrape complete: ${[...summaries.values()].reduce((sum, item) => sum + item.articles, 0)} articles; ${failures} partial subcategories.`,
  );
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
