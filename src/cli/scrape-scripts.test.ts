import { readdir, readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const cli = new URL("./", import.meta.url);

describe("prose scrape script", () => {
  it("provides exactly one combined scrape script", async () => {
    const scripts = (await readdir(cli))
      .filter((name) => name.startsWith("scrape-") || name === "scrape.ts")
      .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
      .sort();
    expect(scripts).toEqual(["scrape.ts"]);
  });

  it("crawls both live tiers and narrows to named hosts", async () => {
    const source = await readFile(new URL("scrape.ts", cli), "utf8");
    expect(source).toContain('sourcesForTier(sources, "http", tiers)');
    expect(source).toContain('sourcesForTier(sources, "browser", tiers)');
    expect(source).toMatch(/narrowToHosts\(/);
    expect(source).not.toMatch(/parseArgs/);
  });
});
