import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { DATA_DIR, ROOT } from "../core/output.ts";
import { Stealthpanda } from "../core/stealthpanda.ts";
import { sourceBudgetFromEnv } from "./budget.ts";
import { checkDocuments } from "./check.ts";
import { FetchClient } from "./fetch.ts";
import { activeHostSources } from "./hosts.ts";
import { narrowToHosts, pendingHostSources, prepareScrapeCache, scrapeHosts, writeRequestJournal } from "./run.ts";

const execute = promisify(execFile);
const WORKERS = 36;
const MAX_WORKERS = 64;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;

async function runScrape(args: string[]): Promise<number> {
  const named = args.filter((arg) => !arg.startsWith("--"));
  if (args.includes("--list")) {
    for (const source of activeHostSources().sort((a, b) => a.host.localeCompare(b.host, "en")))
      console.log(source.host);
    return 0;
  }
  const sources = activeHostSources();
  const requested = narrowToHosts(sources, named);
  const selected = named.length ? requested : await pendingHostSources(requested);
  if (!selected.length) {
    console.log("No scrape hosts need work.");
    return 0;
  }
  const cacheDir = await prepareScrapeCache();
  const browser = new Stealthpanda({ timeout: TIMEOUT_MS });
  let renderer: ((url: string) => Promise<{ url: string; status: number; html: string }>) | undefined;
  try {
    await browser.websocketUrl();
    renderer = (url) => browser.render(url);
  } catch (error) {
    console.log(`Browser rendering is unavailable, so this run keeps plain HTTP: ${String(error)}`);
  }
  const client = new FetchClient({ cacheDir, minInterval: MINIMUM_INTERVAL_MS, timeout: TIMEOUT_MS, renderer });
  console.log(
    `Scraping ${selected.length} hosts into ${path.join(DATA_DIR, "documents")} with plain HTTP and browser retry`,
  );
  if (!named.length && selected.length < requested.length)
    console.log(`${requested.length - selected.length} hosts already carry this crawl and are skipped.`);
  console.log(
    "Responses are cached outside the repository for resumption; retrieved times keep their original values.",
  );
  let stopping = false;
  const stop = () => stopping;
  for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.once(signal, () => {
      stopping = true;
      console.log(`${signal} received; finishing the current hosts and writing their folders.`);
    });
  const { summaries, failures } = await scrapeHosts(selected, client, {
    workers: Math.min(MAX_WORKERS, Math.max(WORKERS, selected.length)),
    budget: sourceBudgetFromEnv(),
    stop,
  });
  await writeRequestJournal(client, cacheDir);
  console.log(
    `Scrape complete: ${[...summaries.values()].reduce((sum, item) => sum + item.articles, 0)} documents; ${failures} partial hosts.`,
  );
  if (stopping) return 130;
  return failures ? 1 : 0;
}

async function changedDocumentHosts(): Promise<string[]> {
  const [diff, untracked] = await Promise.all([
    execute("git", ["diff", "--name-only", "-z", "HEAD", "--", "data/documents"], { cwd: ROOT }),
    execute("git", ["ls-files", "--others", "--exclude-standard", "-z", "--", "data/documents"], { cwd: ROOT }),
  ]);
  const hosts = new Set<string>();
  for (const file of `${diff.stdout}\0${untracked.stdout}`.split("\0")) {
    const parts = file.split("/");
    if (parts[0] === "data" && parts[1] === "documents" && parts[2]) hosts.add(parts[2]);
  }
  return [...hosts].sort();
}

async function runCheck(args: string[]): Promise<number> {
  const summary = args.includes("--summary");
  const changed = args.includes("--changed");
  const named = args.filter((arg) => !arg.startsWith("--"));
  if (changed && named.length) throw new Error("Use --changed or host names, not both.");
  const selected = changed ? await changedDocumentHosts() : named;
  if (changed && selected.length === 0) {
    console.log("No changed document hosts.");
    return 0;
  }
  const result = await checkDocuments(DATA_DIR, selected.length ? selected : undefined);
  if (!summary) {
    console.log(JSON.stringify(result, null, 2));
    return 0;
  }
  const documents = Number(result.documents);
  const hosts = Number(result.hosts);
  console.log(
    `## Host documents\n\n${documents.toLocaleString("en-US")} documents across ${hosts.toLocaleString("en-US")} hosts.\n`,
  );
  return 0;
}

export async function main(argv = process.argv.slice(2)): Promise<number> {
  const [command = "scrape", ...args] = argv;
  if (command === "scrape") return runScrape(args);
  if (command === "check") return runCheck(args);
  throw new Error(`Unknown command: ${command}. Use "scrape" or "check".`);
}

if (import.meta.main) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
}
