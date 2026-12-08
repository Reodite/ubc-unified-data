import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REJECTED_HOSTS } from "../host-crawl/hosts/category-routing.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "./catalog.ts";
import {
  assertHostTiers,
  crawlSettledDead,
  deadByCrawl,
  parseHostTierIndex,
  readHostTierIndex,
  sourcesForTier,
  tierLookup,
  unclassifiedHosts,
  writeHostTierIndex,
  type HostTierIndex,
} from "./host-tiers.ts";
import { HOST_ZERO_EXPLANATIONS } from "./host-zeroes.ts";
import { readPublishedHosts } from "./run.ts";

const at = "2026-12-08T00:00:00.000Z";
const record = (host: string) => ({
  host,
  reason: "HTTP 403; rendered page served content",
  evidence: `https://${host}/`,
  http_status: 403,
  rendered_status: 200,
  observed_by: "probe" as const,
  checked_at: at,
});
const example = (): HostTierIndex => ({
  generated_at: at,
  http: ["www.arts.ubc.ca"],
  browser: [record("science.ubc.ca")],
  dead: [record("aerl.ubc.ca")],
});

describe("host tier index", () => {
  it("maps each host to exactly one tier", () => {
    const tiers = tierLookup(parseHostTierIndex(example()));
    expect(tiers.get("www.arts.ubc.ca")).toBe("http");
    expect(tiers.get("science.ubc.ca")).toBe("browser");
    expect(tiers.get("aerl.ubc.ca")).toBe("dead");
  });

  it("rejects a host recorded in two tiers", () => {
    const value = example();
    value.dead.push(record("www.arts.ubc.ca"));
    expect(() => parseHostTierIndex(value)).toThrow(/more than one tier/);
  });

  it("rejects unsorted, unnormalized or unexplained records", () => {
    expect(() => parseHostTierIndex({ ...example(), http: ["www.arts.ubc.ca", "aaps.ubc.ca"] })).toThrow(/sorted/);
    expect(() => parseHostTierIndex({ ...example(), http: ["WWW.Arts.ubc.ca"] })).toThrow(/normalized/);
    expect(() => parseHostTierIndex({ ...example(), dead: [{ ...record("aerl.ubc.ca"), reason: " " }] })).toThrow(
      /reason/,
    );
    expect(() => parseHostTierIndex({ ...example(), dead: [{ ...record("aerl.ubc.ca"), http_status: 999 }] })).toThrow(
      /status/,
    );
  });

  it("records who settled a tier and rejects an unknown observer", () => {
    const legacy: Record<string, unknown> = { ...record("aerl.ubc.ca") };
    delete legacy.observed_by;
    expect(parseHostTierIndex({ ...example(), dead: [legacy] }).dead[0]?.observed_by).toBe("probe");
    expect(() =>
      parseHostTierIndex({ ...example(), dead: [{ ...record("aerl.ubc.ca"), observed_by: "human" }] }),
    ).toThrow(/observed_by/);
  });

  it("keeps the dead reason a crawl recorded", () => {
    const settled = deadByCrawl("soci.ubc.ca", "Redirects to https://sociology.ubc.ca/", "https://soci.ubc.ca/", at);
    const index = parseHostTierIndex({ generated_at: at, http: ["www.arts.ubc.ca"], browser: [], dead: [settled] });
    expect(crawlSettledDead(index).get("soci.ubc.ca")).toEqual(settled);
    expect(crawlSettledDead(parseHostTierIndex(example())).size).toBe(0);
  });

  it("reports hosts the index does not classify", () => {
    const tiers = parseHostTierIndex(example());
    expect(unclassifiedHosts(["www.arts.ubc.ca", "history.ubc.ca"], tiers)).toEqual(["history.ubc.ca"]);
    expect(() => assertHostTiers(tiers, ["history.ubc.ca"])).toThrow(/probe:hosts.*history\.ubc\.ca/);
  });

  it("selects only the requested tier", () => {
    const tiers = parseHostTierIndex(example());
    const sources = [
      { host: "www.arts.ubc.ca", key: "arts-advising" },
      { host: "science.ubc.ca", key: "science-advising" },
      { host: "aerl.ubc.ca", key: "aerl.ubc.ca" },
    ];
    expect(sourcesForTier(sources, "http", tiers).map((source) => source.key)).toEqual(["arts-advising"]);
    expect(sourcesForTier(sources, "browser", tiers).map((source) => source.key)).toEqual(["science-advising"]);
  });

  it("writes a canonical sorted file that reads back", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "host-tiers-"));
    try {
      await mkdir(path.join(root, "prose"), { recursive: true });
      const written = await writeHostTierIndex(
        { generated_at: at, http: ["www.arts.ubc.ca", "aaps.ubc.ca"], browser: [], dead: [] },
        root,
      );
      expect(written.http).toEqual(["aaps.ubc.ca", "www.arts.ubc.ca"]);
      expect(await readHostTierIndex(root)).toEqual(written);
      expect(await readFile(path.join(root, "prose/_host-tiers.json"), "utf8")).toMatch(/\n$/);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("covers every known host without owner-rejected hosts", async () => {
    const tiers = await readHostTierIndex();
    const sources = proseSources(await readPublishedHosts(), registeredHostnames());
    const hosts = [
      ...new Set([...sources.map((source) => source.host), ...Object.keys(HOST_ZERO_EXPLANATIONS)]),
    ].filter((host) => !REJECTED_HOSTS.has(host));
    expect(unclassifiedHosts(hosts, tiers)).toEqual([]);
    const classified = [
      ...tiers.http,
      ...tiers.browser.map((item) => item.host),
      ...tiers.dead.map((item) => item.host),
    ];
    expect(classified.filter((host) => REJECTED_HOSTS.has(host))).toEqual([]);
  });
});
