import path from "node:path";
import { parseArgs } from "node:util";
import { DATA_DIR } from "../core/output.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { scrapeCategory } from "../prose/host-categories.ts";
import { prepareProseCache, readPublishedHosts, scrapeProseSources, writeRequestJournal } from "../prose/run.ts";

export async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      list: { type: "boolean" },
      skip: { type: "string", multiple: true, default: [] },
      refresh: { type: "boolean", default: false },
      "mirror-only": { type: "boolean", default: false },
      "no-fill-missing": { type: "boolean", default: false },
      workers: { type: "string", default: "3" },
      "min-interval": { type: "string", default: "500" },
      timeout: { type: "string", default: "30" },
    },
  });
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  if (values.list) {
    for (const source of sources)
      console.log(
        `${source.key.padEnd(48)} ${source.strategy.padEnd(10)} ${scrapeCategory(source.host).padEnd(8)} ${source.title}`,
      );
    return 0;
  }
  const named = [...positionals, ...values.skip];
  const unknown = named.filter((key) => !sources.some((source) => source.key === key));
  if (unknown.length) throw new Error(`Unknown prose subcategories: ${unknown.join(", ")}`);
  const browser = positionals.filter((key) =>
    sources.some((source) => source.key === key && scrapeCategory(source.host) === "browser"),
  );
  if (browser.length)
    throw new Error(`Browser-scraped sources are collected by "npm run scrape:browser": ${browser.join(", ")}`);
  const workers = Number(values.workers);
  const minimum = Number(values["min-interval"]);
  const timeout = Number(values.timeout);
  if (
    !Number.isInteger(workers) ||
    workers < 1 ||
    workers > 8 ||
    !Number.isFinite(minimum) ||
    minimum < 0 ||
    !Number.isFinite(timeout) ||
    timeout <= 0
  )
    throw new Error("Use 1–8 source workers, a nonnegative minimum interval, and a positive timeout.");
  const selected = sources.filter(
    (source) =>
      scrapeCategory(source.host) === "http" &&
      (!positionals.length || positionals.includes(source.key)) &&
      !values.skip.includes(source.key) &&
      (!values["mirror-only"] || source.strategy === "mirror"),
  );
  const cacheDir = await prepareProseCache();
  const client = new ProseClient({
    cacheDir,
    refresh: values.refresh,
    minInterval: minimum,
    timeout: timeout * 1000,
    blockedHosts: sources.filter((source) => values.skip.includes(source.key)).map((source) => source.host),
  });
  console.log(
    `Collecting ${selected.length} prose subcategories under ${path.join(DATA_DIR, "prose")} (curated and derived faculty sources)`,
  );
  console.log("Source snapshots are cached for resumption; retrieval timestamps retain their original values.");
  const { summaries, failures } = await scrapeProseSources(sources, selected, client, {
    workers,
    fillMissing: !values["no-fill-missing"],
    log: console.log,
  });
  await writeRequestJournal(client, cacheDir);
  console.log(
    `Selected collection complete: ${[...summaries.values()].reduce((sum, item) => sum + item.articles, 0)} articles; ${failures} partial subcategories.`,
  );
  return failures ? 1 : 0;
}

if (import.meta.main) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
