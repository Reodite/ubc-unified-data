import { readFileSync } from "node:fs";
import type { CheerioAPI } from "cheerio";
import { defineDrupalFaqHost } from "../host-scrapers/engines/drupal-faq.ts";
import { normalizePuraArticle } from "../host-scrapers/normalizers/pura.ts";
import { hasUbcBranding } from "../scraping/ubc.ts";
import type { HostScraper, PublicGetView, Snapshot } from "./contracts.ts";
import { assertAdmittedHostname } from "./hosts/category-routing.ts";
import { createGenericScraper } from "./hosts/generic.ts";
import { defineWordpressHost } from "./hosts/scraper.ts";
import { hostUrl, normalizeHost } from "./urls.ts";

interface Branding {
  unit: string;
  faculty?: string;
  footer?: string;
  allowHttpWordmark?: boolean;
}

interface Declaration {
  hostname: string;
  engine: "wordpress" | "drupal-faq";
  title: string;
  scope: string;
  selectors: string[];
  branding: Branding;
  normalizer?: "pura";
  main?: string;
  contacts?: string[];
  regions?: string[];
  homepageRegions?: string[];
  homepageBodyClass?: string;
  faqResults?: string;
  adapter?: {
    views?: PublicGetView[];
    optionalAbsent?: string[];
    sitemaps?: { path: string; rootOnlyLocation?: string }[];
  };
}

function parseDeclarations(bytes: Uint8Array): Declaration[] {
  const root: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (!root || typeof root !== "object" || !Array.isArray((root as { hosts?: unknown }).hosts))
    throw new Error("Host declarations must contain a hosts array");
  const seen = new Set<string>();
  return (root as { hosts: unknown[] }).hosts.map((raw) => {
    if (!raw || typeof raw !== "object") throw new Error("Invalid host declaration");
    const value = raw as Record<string, unknown>;
    const hostname = value.hostname;
    if (typeof hostname !== "string" || normalizeHost(hostname) !== hostname)
      throw new Error("Declared hostname must be normalized");
    if (seen.has(hostname)) throw new Error(`Duplicate declared hostname: ${hostname}`);
    seen.add(hostname);
    if (value.engine !== "wordpress" && value.engine !== "drupal-faq")
      throw new Error(`Unknown host engine for ${hostname}`);
    for (const key of ["title", "scope"] as const)
      if (typeof value[key] !== "string") throw new Error(`Missing ${key} for ${hostname}`);
    if (!Array.isArray(value.selectors) || value.selectors.some((item) => typeof item !== "string"))
      throw new Error(`Invalid selectors for ${hostname}`);
    if (!value.branding || typeof value.branding !== "object" || typeof (value.branding as Branding).unit !== "string")
      throw new Error(`Missing branding for ${hostname}`);
    if (value.engine === "drupal-faq") {
      if (typeof value.main !== "string" || !Array.isArray((value.adapter as { views?: unknown })?.views))
        throw new Error(`Incomplete Drupal FAQ declaration for ${hostname}`);
      for (const key of ["contacts", "regions", "homepageRegions"] as const)
        if (!Array.isArray(value[key]) || (value[key] as unknown[]).some((item) => typeof item !== "string"))
          throw new Error(`Invalid ${key} for ${hostname}`);
    }
    return value as unknown as Declaration;
  });
}

const declarations = parseDeclarations(
  readFileSync(new URL("../host-scrapers/declarations/hosts.json", import.meta.url)),
);

function branding(declaration: Declaration): Branding & { homepage: string } {
  return { homepage: `https://${declaration.hostname}/`, ...declaration.branding };
}

function declaredScraper(declaration: Declaration): HostScraper {
  const home = `https://${declaration.hostname}/`;
  const identity = branding(declaration);
  const officialHomepage = ($: CheerioAPI, snapshot: Snapshot) =>
    hostUrl(snapshot.url, declaration.hostname) === home && hasUbcBranding($, snapshot.url, identity);

  if (declaration.engine === "wordpress")
    return defineWordpressHost({
      hostname: declaration.hostname,
      title: declaration.title,
      scope: declaration.scope,
      selectors: declaration.selectors,
      ...(declaration.normalizer === "pura" ? { normalizeArticle: normalizePuraArticle } : {}),
      officialHomepage,
    });

  if (!declaration.main || !declaration.adapter?.views?.[0])
    throw new Error(`Incomplete Drupal FAQ declaration for ${declaration.hostname}`);
  const main = declaration.main;
  return defineDrupalFaqHost({
    hostname: declaration.hostname,
    title: declaration.title,
    scope: declaration.scope,
    selectors: declaration.selectors,
    main,
    contacts: declaration.contacts ?? [],
    regions: declaration.regions ?? [],
    homepageRegions: declaration.homepageRegions ?? [],
    homepageBodyClass: declaration.homepageBodyClass ?? "",
    faq: declaration.adapter.views[0],
    faqResults: declaration.faqResults ?? ".view-faqs > .view-content",
    adapter: { kind: "html" as const, allowedTypes: [], ...declaration.adapter },
    officialHomepage: ($, snapshot) => officialHomepage($, snapshot) && $(main).length === 1,
  });
}

export function createRegistry(scrapers: readonly HostScraper[]): ReadonlyMap<string, HostScraper> {
  const result = new Map<string, HostScraper>();
  for (const scraper of scrapers) {
    const host = normalizeHost(scraper.hostname);
    if (result.has(host)) throw new Error(`Duplicate registered hostname: ${host}`);
    if (host !== scraper.hostname) throw new Error("Registered hostname must be normalized");
    result.set(host, scraper);
  }
  return result;
}
export function parseGenericHostnames(bytes: Uint8Array): string[] {
  const names: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (
    !Array.isArray(names) ||
    names.some(
      (name, index) =>
        typeof name !== "string" || normalizeHost(name) !== name || (index > 0 && names[index - 1] >= name),
    )
  )
    throw new Error("Generic host registry must contain sorted unique official hostnames");
  return names as string[];
}
const genericHostnames = parseGenericHostnames(
  readFileSync(new URL("../host-scrapers/declarations/generic-hosts.json", import.meta.url)),
);
const declared = createRegistry(declarations.map(declaredScraper));
const registry = createRegistry([...declared.values(), ...genericHostnames.map(createGenericScraper)]);

export function declaredHostnames(): string[] {
  return [...declared.keys()].sort();
}
export function registeredHostnames(): string[] {
  return [...registry.keys()].sort();
}
export function getHostScraper(hostname: string): HostScraper {
  assertAdmittedHostname(normalizeHost(hostname));
  const result = registry.get(normalizeHost(hostname));
  if (!result) throw new Error("Hostname has no explicitly registered accepted scraper");
  return result;
}
