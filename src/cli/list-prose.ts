import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { scrapeCategory } from "../prose/host-categories.ts";
import { readPublishedHosts } from "../prose/run.ts";

/** Print every prose source with its scrape category; scraping runs only through scrape:http and scrape:browser. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  for (const source of sources) {
    console.log(
      `${source.key.padEnd(48)} ${source.strategy.padEnd(10)} ${scrapeCategory(source.host).padEnd(8)} ${source.title}`,
    );
  }
  const http = sources.filter((source) => scrapeCategory(source.host) === "http").length;
  console.log(`\n${sources.length} sources: ${http} http, ${sources.length - http} browser`);
  return 0;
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
