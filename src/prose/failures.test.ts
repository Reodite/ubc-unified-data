import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeProseFailures } from "./output.ts";
import type { ProseSource } from "./model.ts";

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

function source(key: string, host: string): ProseSource {
  return {
    key,
    title: `Public ${host} prose`,
    host,
    campus: "vancouver",
    strategy: "auto",
    scope: () => null,
  };
}

async function writeSource(
  root: string,
  key: string,
  inventory: Array<Record<string, unknown>>,
  discoveryErrors: string[] = [],
): Promise<void> {
  const folder = path.join(root, "prose", key);
  await mkdir(folder, { recursive: true });
  await writeFile(
    path.join(folder, "_coverage.json"),
    JSON.stringify({ status: "partial", articles: 1, discovery_errors: discoveryErrors }),
  );
  await writeFile(path.join(folder, "_inventory.json"), JSON.stringify(inventory));
}

describe("prose failure register", () => {
  it("records blocked and dead URLs with grouped reasons", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "prose-failures-"));
    directories.push(root);
    await writeSource(root, "blocked.ubc.ca", [
      {
        url: "https://blocked.ubc.ca/rate-limited",
        status: "unavailable",
        reason: "ProseFetchError: HTTP 429: https://blocked.ubc.ca/rate-limited",
        http_status: 429,
      },
      {
        url: "https://blocked.ubc.ca/timeout",
        status: "failed",
        reason: "TimeoutError: https://blocked.ubc.ca/timeout",
        http_status: null,
      },
      {
        url: "https://blocked.ubc.ca/missing",
        status: "unavailable",
        reason: "ProseFetchError: HTTP 404: https://blocked.ubc.ca/missing",
        http_status: 404,
      },
    ]);
    await writeSource(
      root,
      "dead.ubc.ca",
      [
        {
          url: "https://dead.ubc.ca/missing",
          status: "unavailable",
          reason: "ProseFetchError: HTTP 404: https://dead.ubc.ca/missing",
          http_status: 404,
        },
      ],
      ["https://dead.ubc.ca/sitemap.xml: HTTP 404"],
    );
    await writeSource(root, "healthy.ubc.ca", [
      { url: "https://healthy.ubc.ca/", status: "collected", reason: null, http_status: 200 },
    ]);

    await writeProseFailures(
      [
        source("blocked.ubc.ca", "blocked.ubc.ca"),
        source("dead.ubc.ca", "dead.ubc.ca"),
        source("healthy.ubc.ca", "healthy.ubc.ca"),
        source("missing.ubc.ca", "missing.ubc.ca"),
      ],
      root,
    );

    const register = JSON.parse(await readFile(path.join(root, "prose/_failures.json"), "utf8"));
    expect(register.campus_scope).toContain("UBC Vancouver");
    expect(register.hosts).toHaveLength(3);
    const blocked = register.hosts.find((host: { subcategory: string }) => host.subcategory === "blocked.ubc.ca");
    expect(blocked.blocked).toBe(true);
    expect(blocked.failed).toBe(1);
    expect(blocked.unavailable).toBe(2);
    expect(blocked.reasons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ http_status: 429, count: 1 }),
        expect.objectContaining({ http_status: 404, count: 1 }),
      ]),
    );
    const dead = register.hosts.find((host: { subcategory: string }) => host.subcategory === "dead.ubc.ca");
    expect(dead.blocked).toBe(false);
    expect(dead.discovery_errors).toContain("https://dead.ubc.ca/sitemap.xml: HTTP 404");
    const missing = register.hosts.find((host: { subcategory: string }) => host.subcategory === "missing.ubc.ca");
    expect(missing.status).toBe("not_collected");
    expect(missing.reasons[0].reason).toBe("No inventory produced");
  });
});
