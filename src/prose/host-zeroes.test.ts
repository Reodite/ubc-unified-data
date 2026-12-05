import { describe, expect, it } from "vitest";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { HOST_ZERO_EXPLANATIONS } from "./host-zeroes.ts";

describe("host zero explanations", () => {
  it("records URL evidence for every host", () => {
    for (const [host, explanation] of Object.entries(HOST_ZERO_EXPLANATIONS)) {
      expect(explanation.evidence, host).toMatch(/^https:\/\//);
      expect(explanation.detail.trim().length, host).toBeGreaterThan(0);
    }
  });

  it("drops exactly the hosts absent from the registry", () => {
    const registry = new Set(registeredHostnames());
    for (const [host, explanation] of Object.entries(HOST_ZERO_EXPLANATIONS)) {
      if (explanation.dropped) expect(registry.has(host), host).toBe(false);
      else expect(registry.has(host), host).toBe(true);
    }
  });

  it("names a canonical host for every duplicate", () => {
    for (const [host, explanation] of Object.entries(HOST_ZERO_EXPLANATIONS))
      if (explanation.reason === "duplicate") expect(explanation.canonical, host).toBeTruthy();
  });

  it("keeps only UBC Vancouver hosts in the registry", () => {
    for (const host of registeredHostnames()) expect(host === "ubc.ca" || host.endsWith(".ubc.ca")).toBe(true);
  });
});
