import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REJECTED_HOSTS } from "./hosts/category-routing.ts";
import {
  createRegistry,
  declaredHostnames,
  getHostScraper,
  parseGenericHostnames,
  registeredHostnames,
} from "./registry.ts";
import { hostUrl, normalizeHost } from "./urls.ts";

const hostname = "bmlscpathology.med.ubc.ca";
describe("explicit hostname dispatch", () => {
  it("dispatches declared modules and explicitly declared generic hostnames", () => {
    const declared = declaredHostnames();
    const generic = parseGenericHostnames(
      readFileSync(new URL("../host-scrapers/declarations/generic-hosts.json", import.meta.url)),
    );
    expect(declared).toEqual(["bmlscpathology.med.ubc.ca", "bullyingandharassment.ubc.ca", "coop.ubc.ca"]);
    expect([...declared, ...generic].sort()).toEqual(registeredHostnames());
    for (const host of generic) {
      if (REJECTED_HOSTS.has(host)) expect(() => getHostScraper(host)).toThrow(/Owner-rejected/);
      else expect(getHostScraper(host).adapter.kind).toBe("auto");
    }
    expect(() => getHostScraper("democracy.network.arts.ubc.ca")).toThrow(/Owner-rejected/);
    expect(getHostScraper(hostname.toUpperCase()).title).toBe(
      "UBC Bachelor of Medical Laboratory Science (BMLSc) Program",
    );
    expect(getHostScraper("BULLYINGANDHARASSMENT.UBC.CA").title).toBe("Bullying and Harassment Prevention at UBC");
    expect(getHostScraper("COOP.UBC.CA").title).toBe("UBC Co-op Programs");
  });
  it("rejects unregistered, duplicate and unnormalized definitions", () => {
    expect(() => getHostScraper("unknown.ubc.ca")).toThrow(/registered/);
    const scraper = getHostScraper(hostname);
    expect(() => createRegistry([scraper, scraper])).toThrow(/Duplicate/);
    expect(() => createRegistry([{ ...scraper, hostname: hostname.toUpperCase() }])).toThrow(/normalized/);
  });
  it.each([
    "ubc.ca.evil.test",
    "personal.example",
    "a..ubc.ca",
    "bmlscpathology.med.ubc.ca:443",
    "bmlscpathology.med.ubc.ca/path",
  ])("rejects invalid hostname %s", (value) => {
    expect(() => normalizeHost(value)).toThrow();
  });
  it.each([
    "http://bmlscpathology.med.ubc.ca/",
    "https://other.ubc.ca/",
    "https://user@bmlscpathology.med.ubc.ca/",
    "https://bmlscpathology.med.ubc.ca:444/",
  ])("rejects unsafe physical URL %s", (value) => {
    expect(() => hostUrl(value, hostname)).toThrow();
  });
  it("retains meaningful physical query and slash identities while removing fragments", () => {
    expect(hostUrl("/?p=42#section", hostname)).toBe(`https://${hostname}/?p=42`);
    expect(hostUrl("/guide", hostname)).not.toBe(hostUrl("/guide/", hostname));
  });
});
