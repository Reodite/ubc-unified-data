import { describe, expect, it } from "vitest";
import {
  PGME_AFC_ATTACHMENT_ONLY,
  PGME_AFC_DIRECTORY,
  PGME_AFC_PROGRAMS,
  PGME_DIRECTORY,
  PGME_PROGRAMS,
} from "./pgme.ts";
import { isOfficialUbcHost, isOkanaganHost } from "./vancouver.ts";

describe("PGME program lists", () => {
  it("records each program once with a unique official page", () => {
    for (const [directory, programs] of [
      [PGME_DIRECTORY, PGME_PROGRAMS],
      [PGME_AFC_DIRECTORY, PGME_AFC_PROGRAMS],
    ] as const) {
      expect(new URL(directory).hostname).toBe("postgrad.med.ubc.ca");
      expect(programs.length).toBeGreaterThan(0);
      const names = programs.map((program) => program.name);
      const urls = programs.map((program) => program.url);
      expect(new Set(names).size).toBe(names.length);
      expect(new Set(urls).size).toBe(urls.length);
      for (const program of programs) {
        expect(program.name.trim()).not.toBe("");
        expect(program.url.startsWith("https://")).toBe(true);
        expect(program.article.startsWith("https://")).toBe(true);
      }
    }
  });

  it("lists programs from the Vancouver PGME directory only", () => {
    for (const program of [...PGME_PROGRAMS, ...PGME_AFC_PROGRAMS]) {
      for (const value of [program.url, program.article]) {
        const host = new URL(value).hostname;
        expect(isOfficialUbcHost(host)).toBe(true);
        expect(isOkanaganHost(host)).toBe(false);
      }
    }
  });

  it("records the attachment-only AFC program on an official host", () => {
    const host = new URL(PGME_AFC_ATTACHMENT_ONLY.url).hostname;
    expect(isOfficialUbcHost(host)).toBe(true);
    expect(isOkanaganHost(host)).toBe(false);
    expect(PGME_AFC_ATTACHMENT_ONLY.url.endsWith(".pdf")).toBe(true);
    expect(PGME_AFC_PROGRAMS.some((program) => program.name === PGME_AFC_ATTACHMENT_ONLY.name)).toBe(false);
  });
});
