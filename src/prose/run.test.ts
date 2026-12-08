import { describe, expect, it } from "vitest";
import { narrowToHosts } from "./run.ts";

const sources = [{ host: "english.ubc.ca" }, { host: "history.ubc.ca" }, { host: "soci.ubc.ca" }];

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
