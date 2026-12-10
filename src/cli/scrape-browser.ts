import { Stealthpanda } from "../core/stealthpanda.ts";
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

const WORKERS = 2;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

/** Scrape the browser tier by rendering pages through Stealthpanda, optionally limited to the hosts named on the command line. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const tiers = await readHostTierIndex();
  assertHostTiers(
    tiers,
    sources.map((source) => source.host),
  );
  const tier = sourcesForTier(sources, "browser", tiers);
  const selected = narrowToHosts(tier, process.argv.slice(2));
  const dead = sources.length - tier.length - sourcesForTier(sources, "http", tiers).length;
  if (!selected.length) {
    console.log("No browser scrape hosts are registered.");
    return 0;
  }
  const cacheDir = await prepareProseCache();
  const browser = new Stealthpanda({ timeout: TIMEOUT_MS });
  // Fail before writing output when the CDP server is not running.
  await browser.websocketUrl();
  const signInPages = await readSignInBlacklist();
  const client = new ProseClient({
    cacheDir,
    signInPages,
    minInterval: MINIMUM_INTERVAL_MS,
    timeout: TIMEOUT_MS,
    renderer: (url) => browser.render(url),
  });
  console.log(`Scraping ${selected.length} browser hosts through Stealthpanda at ${browser.endpoint}`);
  console.log(`${dead} dead hosts are recorded in data/prose/_host-tiers.json and skipped.`);
  const { summaries, failures } = await scrapeProseSources(sources, selected, client, { workers: WORKERS });
  await writeRequestJournal(client, cacheDir);
  console.log(
    `Browser scrape complete: ${[...summaries.values()].reduce((sum, item) => sum + item.articles, 0)} articles; ${failures} partial subcategories.`,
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
