import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { assertHostTiers, readHostTierIndex, tierLookup } from "../prose/host-tiers.ts";
import { readPublishedHosts } from "../prose/run.ts";

/** Print every prose source with its crawl tier; scraping runs only through scrape:http and scrape:browser. */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const tiers = await readHostTierIndex();
  assertHostTiers(
    tiers,
    sources.map((source) => source.host),
  );
  const lookup = tierLookup(tiers);
  for (const source of sources) {
    console.log(
      `${source.key.padEnd(48)} ${source.strategy.padEnd(10)} ${(lookup.get(source.host) ?? "unclassified").padEnd(8)} ${source.title}`,
    );
  }
  const count = (tier: string) => sources.filter((source) => lookup.get(source.host) === tier).length;
  console.log(`\n${sources.length} sources: ${count("http")} http, ${count("browser")} browser, ${count("dead")} dead`);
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
