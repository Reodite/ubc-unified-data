import { Stealthpanda } from "../core/stealthpanda.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { scrapeCategory } from "../prose/host-categories.ts";
import { prepareProseCache, readPublishedHosts, scrapeProseSources, writeRequestJournal } from "../prose/run.ts";

const WORKERS = 2;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

/** Scrape every host in the browser category by rendering its pages through Stealthpanda. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const selected = sources.filter((source) => scrapeCategory(source.host) === "browser");
  if (!selected.length) {
    console.log("No browser scrape hosts are registered.");
    return 0;
  }
  const cacheDir = await prepareProseCache();
  const browser = new Stealthpanda({ timeout: TIMEOUT_MS });
  // Fail before writing output when the CDP server is not running.
  await browser.websocketUrl();
  const client = new ProseClient({
    cacheDir,
    minInterval: MINIMUM_INTERVAL_MS,
    timeout: TIMEOUT_MS,
    renderer: (url) => browser.render(url),
  });
  console.log(`Scraping ${selected.length} browser hosts through Stealthpanda at ${browser.endpoint}`);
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
