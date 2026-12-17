import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { narrowToHosts, pendingHostSources } from "./run.ts";
import { SCRAPE_PIPELINE } from "./write.ts";

const sources = [{ host: "english.ubc.ca" }, { host: "history.ubc.ca" }, { host: "soci.ubc.ca" }];
const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe("narrowToHosts", () => {
  it("keeps every source when no host is named", () => {
    expect(narrowToHosts(sources, [])).toEqual(sources);
    expect(narrowToHosts(sources, ["  "])).toEqual(sources);
  });

  it("keeps only the named hosts and normalises case and a trailing dot", () => {
    expect(narrowToHosts(sources, ["History.UBC.ca."])).toEqual([{ host: "history.ubc.ca" }]);
  });

  it("rejects a host outside the run so a typo cannot skip work", () => {
    expect(() => narrowToHosts(sources, ["english.ubc.ca", "psych.ubc.ca"])).toThrow(
      "Hosts are not selected for this run: psych.ubc.ca",
    );
  });
});

describe("pendingHostSources", () => {
  it("keeps uncovered sources and skips ones this pipeline already crawled", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "prose-resume-"));
    directories.push(root);
    const source = (host: string) => ({
      host,
      title: host,
      campus: "vancouver" as const,
      strategy: "auto" as const,
      scope: () => null,
    });
    for (const [host, pipeline] of [
      ["done.ubc.ca", SCRAPE_PIPELINE],
      ["stale.ubc.ca", "sitemap-only"],
    ] as const) {
      await mkdir(path.join(root, "documents", host), { recursive: true });
      await writeFile(path.join(root, "documents", host, "_coverage.json"), JSON.stringify({ pipeline }));
    }
    const pending = await pendingHostSources(
      [source("done.ubc.ca"), source("stale.ubc.ca"), source("absent.ubc.ca")],
      root,
    );
    expect(pending.map((item) => item.host)).toEqual(["stale.ubc.ca", "absent.ubc.ca"]);
  });
});
