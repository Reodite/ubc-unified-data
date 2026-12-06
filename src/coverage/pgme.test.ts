import { describe, expect, it } from "vitest";
import { PGME_DIRECTORY, PGME_PROGRAMS } from "./pgme.ts";
import { isOfficialUbcHost, isOkanaganHost } from "./vancouver.ts";

describe("PGME program list", () => {
  it("records each program once with a unique official page", () => {
    expect(PGME_PROGRAMS.length).toBeGreaterThan(0);
    const names = PGME_PROGRAMS.map((program) => program.name);
    const urls = PGME_PROGRAMS.map((program) => program.url);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(urls).size).toBe(urls.length);
    for (const program of PGME_PROGRAMS) {
      expect(program.name.trim()).not.toBe("");
      expect(program.url.startsWith("https://")).toBe(true);
      expect(program.article.startsWith("https://")).toBe(true);
    }
  });

  it("lists programs from the Vancouver PGME directory only", () => {
    expect(new URL(PGME_DIRECTORY).hostname).toBe("postgrad.med.ubc.ca");
    for (const program of PGME_PROGRAMS) {
      for (const value of [program.url, program.article]) {
        const host = new URL(value).hostname;
        expect(isOfficialUbcHost(host)).toBe(true);
        expect(isOkanaganHost(host)).toBe(false);
      }
    }
  });
});
