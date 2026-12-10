import { describe, expect, it } from "vitest";
import { assertPublishedHosts, facultyProseSources } from "./faculty.ts";
import { publicProseScope } from "./scope.ts";

describe("derived faculty prose sources", () => {
  it("creates one auto source per published host that curated sources do not cover", () => {
    const sources = facultyProseSources(
      [{ hostname: "www.arts.ubc.ca" }, { hostname: "bmlscpathology.med.ubc.ca" }, { hostname: "science.ubc.ca" }],
      new Set(["science.ubc.ca"]),
    );
    expect(sources.map((source) => source.key)).toEqual(["bmlscpathology.med.ubc.ca", "www.arts.ubc.ca"]);
    for (const source of sources) {
      expect(source).toMatchObject({
        host: source.key,
        title: `Public ${source.key} prose`,
        campus: "vancouver",
        strategy: "auto",
        audience: "public_institutional",
        roots: [`https://${source.key}/`],
      });
      expect(source.scope).toBe(publicProseScope);
    }
  });

  it("follows in-page links so a missing or partial sitemap does not bound the inventory", () => {
    for (const source of facultyProseSources([{ hostname: "altshuler.zoology.ubc.ca" }]))
      expect(source.followLinks).toBeUndefined();
  });

  it("normalizes duplicate hostnames and rejects malformed registry entries", () => {
    expect(
      facultyProseSources([{ hostname: "BMLScPathology.Med.UBC.CA" }, { hostname: "bmlscpathology.med.ubc.ca" }]).map(
        (source) => source.key,
      ),
    ).toEqual(["bmlscpathology.med.ubc.ca"]);
    expect(() => assertPublishedHosts({ hostname: "science.ubc.ca" })).toThrow("array");
    expect(() => assertPublishedHosts([{ hostname: "Science.UBC.CA" }])).toThrow("normalized");
    expect(() => assertPublishedHosts([{ hostname: "science.ubc.ca" }, { hostname: "science.ubc.ca" }])).toThrow(
      "Duplicate",
    );
  });

  it("refuses published hosts that are not public content endpoints", () => {
    expect(() => facultyProseSources([{ hostname: "authentication.ubc.ca" }])).toThrow();
    expect(() => facultyProseSources([{ hostname: "outside.example" }])).toThrow();
  });
});
