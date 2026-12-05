import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { DATA_DIR } from "../core/output.ts";
import { assertExternalPath, DEFAULT_EXTERNAL_ROOT } from "../host-crawl/paths.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import { collectLiveSource } from "../prose/collect.ts";
import { assertPublishedHosts, type PublishedHost } from "../prose/faculty.ts";
import { collectMirroredSource, MIRROR_PROSE_SOURCES } from "../prose/mirrors.ts";
import type { CollectionResult } from "../prose/model.ts";
import { writeProseCategory, writeProseIndex, type ProseCategorySummary } from "../prose/output.ts";

/** Published faculty hosts extend the curated corpus; an uncollected registry is an empty extension. */
async function readPublishedHosts(): Promise<PublishedHost[]> {
  try {
    return assertPublishedHosts(JSON.parse(await readFile(path.join(DATA_DIR, "official-hosts.json"), "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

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
    for (const source of sources) console.log(`${source.key.padEnd(48)} ${source.strategy.padEnd(10)} ${source.title}`);
    return 0;
  }
  const unknown = [...positionals, ...values.skip].filter((key) => !sources.some((source) => source.key === key));
  if (unknown.length) throw new Error(`Unknown prose subcategories: ${unknown.join(", ")}`);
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
      (!positionals.length || positionals.includes(source.key)) &&
      !values.skip.includes(source.key) &&
      (!values["mirror-only"] || source.strategy === "mirror"),
  );
  const cacheDir = assertExternalPath(path.join(DEFAULT_EXTERNAL_ROOT, "state/source-prose/cache"));
  await mkdir(cacheDir, { recursive: true, mode: 0o700 });
  const client = new ProseClient({
    cacheDir,
    refresh: values.refresh,
    minInterval: minimum,
    timeout: timeout * 1000,
    blockedHosts: sources.filter((source) => values.skip.includes(source.key)).map((source) => source.host),
  });
  const summaries = new Map<string, ProseCategorySummary>();
  let next = 0;
  let failures = 0;
  console.log(
    `Collecting ${selected.length} prose subcategories under ${path.join(DATA_DIR, "prose")} (curated and derived faculty sources)`,
  );
  console.log("Source snapshots are cached for resumption; retrieval timestamps retain their original values.");
  await writeProseIndex(sources, summaries);
  const worker = async () => {
    for (;;) {
      const source = selected[next++];
      if (!source) return;
      console.log(`START ${source.key}`);
      let result: CollectionResult;
      try {
        if (source.strategy === "mirror") {
          const definition = MIRROR_PROSE_SOURCES.find((item) => item.source.key === source.key)!;
          result = await collectMirroredSource(definition, client, DATA_DIR, !values["no-fill-missing"]);
        } else {
          result = await collectLiveSource(source, client, console.log);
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
      const summary = await writeProseCategory(source, result);
      summaries.set(source.key, summary);
      if (summary.status === "partial") failures++;
      console.log(
        `DONE ${source.key}: ${summary.articles} articles, ${summary.inventory_urls} inventoried URLs, ${summary.status}`,
      );
    }
  };
  await Promise.all(Array.from({ length: Math.min(workers, selected.length) }, worker));
  await writeProseIndex(sources, summaries);
  await writeFile(path.join(cacheDir, "last-run-requests.json"), JSON.stringify(client.journal, null, 2), {
    mode: 0o600,
  });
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
