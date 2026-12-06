import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { scrapeCategory } from "../prose/host-categories.ts";
import { prepareProseCache, readPublishedHosts, scrapeProseSources, writeRequestJournal } from "../prose/run.ts";

const WORKERS = 3;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

/** Scrape every host in the HTTP category with ordinary requests. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const selected = sources.filter((source) => scrapeCategory(source.host) === "http");
  if (!selected.length) {
    console.log("No HTTP scrape hosts are registered.");
    return 0;
  }
  const cacheDir = await prepareProseCache();
  const client = new ProseClient({
    cacheDir,
    minInterval: MINIMUM_INTERVAL_MS,
    timeout: TIMEOUT_MS,
  });
  console.log(
    `Scraping ${selected.length} HTTP hosts under ${path.join(DATA_DIR, "prose")} (curated and derived faculty sources)`,
  );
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
