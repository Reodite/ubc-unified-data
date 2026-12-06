import { normalizeHost } from "../host-crawl/urls.ts";

/** How a prose host is scraped: ordinary HTTP requests or a rendered browser page. */
export const SCRAPE_CATEGORIES = ["http", "browser"] as const;

export type ScrapeCategory = (typeof SCRAPE_CATEGORIES)[number];

/**
 * Hosts that answer ordinary requests with 403, 429 or an access interstitial
 * (see data/prose/_failures.json), so their pages are rendered through Stealthpanda.
 * Every other registered host keeps the HTTP scraper.
 */
export const BROWSER_SCRAPE_HOSTNAMES: readonly string[] = [
  "allard.ubc.ca",
  "apsc.ubc.ca",
  "climatejustice.ubc.ca",
  "emerituscollege.ubc.ca",
  "english.ubc.ca",
  "fhis.ubc.ca",
  "give.ubc.ca",
  "global.ubc.ca",
  "goglobal.ubc.ca",
  "grsj.arts.ubc.ca",
  "history.ubc.ca",
  "hr.ubc.ca",
  "ies.ubc.ca",
  "magazine.alumni.ubc.ca",
  "pharmsci.ubc.ca",
  "planning.ubc.ca",
  "scarp.ubc.ca",
  "science.ubc.ca",
  "soci.ubc.ca",
  "uprightopenmri.ubc.ca",
  "www.grad.ubc.ca",
  "www.hr.ubc.ca",
  "www.psych.ubc.ca",
  "www.research.ubc.ca",
  "www.sauder.ubc.ca",
];

const BROWSER_SCRAPE_HOSTS: ReadonlySet<string> = new Set(BROWSER_SCRAPE_HOSTNAMES.map(normalizeHost));

/** Assign a host to its scrape category; undeclared hosts stay on plain HTTP. */
export function scrapeCategory(hostname: string): ScrapeCategory {
  return BROWSER_SCRAPE_HOSTS.has(normalizeHost(hostname)) ? "browser" : "http";
}
