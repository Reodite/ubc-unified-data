import { readdir, readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const cli = new URL("./", import.meta.url);

describe("prose scrape scripts", () => {
  it("provides exactly one script per scrape category", async () => {
    const scripts = (await readdir(cli))
      .filter((name) => name.startsWith("scrape-") && name.endsWith(".ts") && !name.endsWith(".test.ts"))
      .sort();
    expect(scripts).toEqual(["scrape-browser.ts", "scrape-http.ts"]);
  });

  it("selects its own category through the shared declaration and narrows to named hosts", async () => {
    for (const [name, category] of [
      ["scrape-http.ts", "http"],
      ["scrape-browser.ts", "browser"],
    ] as const) {
      const source = await readFile(new URL(name, cli), "utf8");
      expect(source).toContain(`sourcesForTier(sources, "${category}", tiers)`);
      expect(source).toMatch(/narrowToHosts\(tier, process\.argv\.slice\(2\)\)/);
      expect(source).not.toMatch(/parseArgs/);
    }
  });
});
