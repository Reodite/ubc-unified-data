import { describe, expect, it } from "vitest";
import { BROWSER_SCRAPE_HOSTNAMES, scrapeCategory } from "./host-categories.ts";

describe("prose host scrape categories", () => {
  it("classifies declared browser hosts", () => {
    expect(scrapeCategory("www.psych.ubc.ca")).toBe("browser");
    expect(scrapeCategory("science.ubc.ca")).toBe("browser");
  });

  it("defaults undeclared hosts to HTTP", () => {
    expect(scrapeCategory("students.ubc.ca")).toBe("http");
    expect(scrapeCategory("www.arts.ubc.ca")).toBe("http");
  });

  it("normalizes hostnames before lookup", () => {
    expect(scrapeCategory("WWW.PSYCH.UBC.CA")).toBe("browser");
  });

  it("keeps the declaration sorted and normalized", () => {
    expect(BROWSER_SCRAPE_HOSTNAMES).toEqual([...BROWSER_SCRAPE_HOSTNAMES].sort());
    for (const hostname of BROWSER_SCRAPE_HOSTNAMES) expect(hostname).toBe(hostname.toLowerCase());
  });

  it("rejects a non-UBC hostname", () => {
    expect(() => scrapeCategory("example.com")).toThrow(/official UBC/);
  });
});
