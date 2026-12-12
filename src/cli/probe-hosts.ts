import { readFile } from "node:fs/promises";
import path from "node:path";
import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR } from "../core/output.ts";
import { Stealthpanda } from "../core/stealthpanda.ts";
import { utcnow } from "../core/utils.ts";
import { REJECTED_HOSTS } from "../host-crawl/hosts/category-routing.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import { ProseClient } from "../prose/client.ts";
import {
  assessHost,
  conclude,
  concludeRender,
  probePlan,
  type Assessment,
  type HostProbeResult,
  type ProbePlan,
} from "../prose/host-probe.ts";
import {
  assertHostTiers,
  crawlSettledDead,
  deadByCrawl,
  readHostTierIndex,
  writeHostTierIndex,
  type HostTierIndex,
  type HostTierRecord,
} from "../prose/host-tiers.ts";
import { HOST_ZERO_EXPLANATIONS } from "../prose/host-zeroes.ts";
import { OFF_TOPIC_HOSTS } from "../prose/off-topic-hosts.ts";
import { narrowToHosts, prepareProseCache, readPublishedHosts } from "../prose/run.ts";

const WORKERS = 4;
const RENDER_WORKERS = 1;
const TIMEOUT_MS = 30_000;
const MINIMUM_INTERVAL_MS = 500;
/** UBC sites throttle a shared client address; let a burst of probe requests cool before rendering. */
const RENDER_COOLDOWN_MS = 15_000;
/** Space rendered probes so one host's burst does not make the next render look blocked. */
const RENDER_INTERVAL_MS = 2_000;
/** A connection reset during a probe burst does not prove a host needs the browser. */
const NETWORK_FAILURE = /network failure/;
const CONFIRM_INTERVAL_MS = 1_500;

async function pool<T>(items: readonly T[], workers: number, task: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    for (;;) {
      const index = next++;
      if (index >= items.length) return;
      await task(items[index]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(workers, items.length) }, worker));
}

/** A missing index on a fresh checkout leaves every host to this probe run. */
async function existingIndex(): Promise<HostTierIndex | null> {
  try {
    return await readHostTierIndex();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function failureKey(): Promise<Map<string, string>> {
  try {
    const file = JSON.parse(await readFile(path.join(DATA_DIR, "prose/_failures.json"), "utf8")) as {
      hosts?: Array<{ host?: unknown; subcategory?: unknown }>;
    };
    return new Map(
      (file.hosts ?? [])
        .filter((row) => typeof row.host === "string" && typeof row.subcategory === "string")
        .map((row) => [row.host as string, row.subcategory as string]),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Map();
    throw error;
  }
}

/**
 * Probe known hosts: plain HTTP first, then Stealthpanda for hosts that only serve rendered pages.
 * Hosts named on the command line are the only ones re-probed; every other tier record is kept.
 */
export async function main(): Promise<number> {
  const sources = proseSources(await readPublishedHosts(), registeredHostnames());
  const known = [...new Set([...sources.map((source) => source.host), ...Object.keys(HOST_ZERO_EXPLANATIONS)])]
    .filter((host) => !REJECTED_HOSTS.has(host))
    .sort();
  const offTopic = new Set(Object.keys(OFF_TOPIC_HOSTS));
  const hosts = narrowToHosts(
    known.map((host) => ({ host })),
    process.argv.slice(2),
  )
    .map((entry) => entry.host)
    .filter((host) => !offTopic.has(host));
  const chosen = new Set(hosts);
  const previous = await existingIndex();
  const settled = previous ? crawlSettledDead(previous) : new Map<string, HostTierRecord>();
  // A dropped duplicate holds no content of its own; the canonical host is collected instead.
  const duplicates = new Map(
    Object.entries(HOST_ZERO_EXPLANATIONS)
      .filter(([, explanation]) => explanation.dropped && explanation.reason === "duplicate" && explanation.canonical)
      .map(([host, explanation]) => [host, explanation.canonical as string]),
  );
  const failing = await failureKey();
  const cacheDir = await prepareProseCache();
  const client = new ProseClient({ cacheDir, minInterval: MINIMUM_INTERVAL_MS, timeout: TIMEOUT_MS, refresh: true });
  const checkedAt = utcnow();
  const assessments = new Map<string, Assessment>();
  const plans = new Map<string, ProbePlan>();
  console.log(`Probing ${hosts.length} selected hosts with plain HTTP; rejected hosts are excluded by policy`);

  let attempted = 0;
  await pool(hosts, WORKERS, async (host) => {
    let inventory: readonly unknown[] = [];
    const key = failing.get(host);
    if (key) {
      try {
        inventory = await readChunkedArray(DATA_DIR, `prose/${key}/_inventory.json`);
      } catch {
        inventory = [];
      }
    }
    const plan = probePlan(host, inventory);
    plans.set(host, plan);
    assessments.set(host, await assessHost(plan, client));
    attempted++;
    if (attempted % 50 === 0) console.log(`  probed ${attempted}/${hosts.length}`);
  });

  // Retry a network-only render decision slowly before spending a render on it.
  const quiet = new ProseClient({ cacheDir, minInterval: CONFIRM_INTERVAL_MS, timeout: TIMEOUT_MS, refresh: true });
  let retried = 0;
  for (const assessment of [...assessments.values()]) {
    if (assessment.decision !== "render" || !NETWORK_FAILURE.test(assessment.reason)) continue;
    const retry = await assessHost(plans.get(assessment.host)!, quiet);
    if (retry.decision === "render") continue;
    assessments.set(assessment.host, retry);
    retried++;
  }
  if (retried) console.log(`${retried} hosts answered plain HTTP on a slower retry.`);

  const results = new Map<string, HostProbeResult>();
  for (const assessment of assessments.values())
    if (assessment.decision !== "render") results.set(assessment.host, conclude(assessment, checkedAt));

  const renderable = [...assessments.values()].filter((assessment) => assessment.decision === "render");
  if (renderable.length) {
    const browser = new Stealthpanda({ timeout: TIMEOUT_MS });
    // Fail before writing the index when no renderer is running.
    await browser.websocketUrl();
    // Render through the client so robots and non-article destinations are enforced as they are in a scrape run.
    const renderClient = new ProseClient({
      cacheDir,
      minInterval: MINIMUM_INTERVAL_MS,
      timeout: TIMEOUT_MS,
      refresh: true,
      renderer: (url) => browser.render(url),
    });
    await new Promise((resolve) => setTimeout(resolve, RENDER_COOLDOWN_MS));
    console.log(`Rendering ${renderable.length} blocked pages through Stealthpanda at ${browser.endpoint}`);
    await pool(renderable, RENDER_WORKERS, async (assessment) => {
      results.set(
        assessment.host,
        await concludeRender(
          assessment,
          async (url) => {
            const rendered = await renderClient.getPage(url);
            return { url: rendered.url, status: rendered.status, html: rendered.body };
          },
          checkedAt,
        ),
      );
      await new Promise((resolve) => setTimeout(resolve, RENDER_INTERVAL_MS));
    });
  }

  const http: string[] = (previous?.http ?? []).filter((host) => !chosen.has(host) && !offTopic.has(host));
  const browserRecords: HostTierRecord[] = (previous?.browser ?? []).filter(
    (record) => !chosen.has(record.host) && !offTopic.has(record.host),
  );
  const dead: HostTierRecord[] = (previous?.dead ?? []).filter(
    (record) => !chosen.has(record.host) && !offTopic.has(record.host),
  );
  let kept = 0;
  for (const host of hosts) {
    const crawlDead = settled.get(host);
    if (crawlDead) {
      dead.push(crawlDead);
      kept++;
      continue;
    }
    const canonical = duplicates.get(host);
    if (canonical) {
      dead.push(
        deadByCrawl(
          host,
          `Redirects to ${canonical}; content is collected under that host`,
          `https://${canonical}/`,
          checkedAt,
        ),
      );
      continue;
    }
    const result = results.get(host);
    if (!result) throw new Error(`Host was probed but produced no tier: ${host}`);
    if (result.tier === "http") http.push(host);
    else if (result.tier === "browser") browserRecords.push(result.record);
    else dead.push(result.record);
  }
  const index = await writeHostTierIndex({ generated_at: checkedAt, http, browser: browserRecords, dead });
  assertHostTiers(index, known);
  console.log(
    `Host tiers written: ${index.http.length} http, ${index.browser.length} browser, ${index.dead.length} dead`,
  );
  if (kept) console.log(`${kept} hosts keep the dead reason their crawl recorded.`);
  for (const record of index.browser) console.log(`  browser ${record.host}: ${record.reason}`);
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
