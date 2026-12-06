import { describe, expect, it } from "vitest";
import { proseSources } from "./catalog.ts";

describe("prose source catalog", () => {
  it("omits rejected hosts from derived sources even when registries list them", () => {
    const keys = proseSources(
      [{ hostname: "bcstudies.ubc.ca" }],
      ["bcstudies.ubc.ca", "bmlscpathology.med.ubc.ca"],
    ).map((source) => source.key);
    expect(keys).not.toContain("bcstudies.ubc.ca");
    expect(keys).toContain("bmlscpathology.med.ubc.ca");
  });

  it("registers each prose source key once", () => {
    const keys = proseSources([], ["science.ubc.ca", "www.arts.ubc.ca"]).map((source) => source.key);
    expect(keys.filter((key) => keys.indexOf(key) !== keys.lastIndexOf(key))).toEqual([]);
  });

  it("keeps curated sources that a registry would otherwise duplicate", () => {
    const keys = proseSources([], ["science.ubc.ca", "www.arts.ubc.ca"]).map((source) => source.key);
    expect(keys.filter((key) => key === "science.ubc.ca")).toEqual([]);
    expect(keys).toContain("science-advising");
    expect(keys).toContain("arts-advising");
  });
});
