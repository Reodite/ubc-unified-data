import { readFileSync } from "node:fs";
import type { Observation } from "../../host-crawl/contracts.ts";
import type { parseSitemap } from "../../host-crawl/discovery/sitemap.ts";

interface SitemapDeclarations {
  mdru: { hostname: string; index: string; children: string[] };
  amsEvents: {
    hostname: string;
    url: string;
    count: number;
    targetPrefix: string;
    contentType: string;
    marker: string;
    replacement: string;
  };
  users: { hostname: string; url: string; targets: string[] };
  attachmentPermalinkHosts: string[];
}

const DECLARATIONS: SitemapDeclarations = JSON.parse(
  readFileSync(new URL("./declarations/reviewed-sitemaps.json", import.meta.url), "utf8"),
);

function reviewedMdruSitemapKind(hostname: string, url: string, exactHost: boolean): "index" | "pages" | null {
  if (!exactHost || hostname !== DECLARATIONS.mdru.hostname) return null;
  if (url === DECLARATIONS.mdru.index) return "index";
  return DECLARATIONS.mdru.children.includes(url) ? "pages" : null;
}

function reviewedAmsEventsSitemap(hostname: string, url: string, exactHost: boolean): boolean {
  return exactHost && hostname === DECLARATIONS.amsEvents.hostname && url === DECLARATIONS.amsEvents.url;
}

export function allowsReviewedSitemapHtmlMime(
  observation: Observation,
  hostname: string,
  url: string,
  exactHost: boolean,
): boolean {
  return (
    reviewedMdruSitemapKind(hostname, url, exactHost) !== null &&
    observation.snapshot.headers["content-type"] === "text/html; charset=UTF-8"
  );
}

export function assertReviewedSitemapIdentity(
  observation: Observation,
  hostname: string,
  url: string,
  exactHost: boolean,
): void {
  if (
    reviewedMdruSitemapKind(hostname, url, exactHost) !== null &&
    (observation.snapshot.requested_url !== url ||
      observation.snapshot.url !== url ||
      !observation.snapshot.body.startsWith('<?xml version="1.0" encoding="UTF-8"?>'))
  )
    throw new Error("Reviewed MDRU sitemap identity changed");
}

export function reviewedSitemapBody(
  observation: Observation,
  hostname: string,
  url: string,
  exactHost: boolean,
): string {
  let sitemapBody = observation.snapshot.body;
  if (reviewedAmsEventsSitemap(hostname, url, exactHost)) {
    const { marker, replacement, contentType } = DECLARATIONS.amsEvents;
    if (
      observation.snapshot.requested_url !== url ||
      observation.snapshot.url !== url ||
      observation.snapshot.headers["content-type"] !== contentType ||
      !sitemapBody.startsWith('<?xml version="1.0" encoding="UTF-8"?>') ||
      sitemapBody.indexOf(marker) < 0 ||
      sitemapBody.indexOf(marker) !== sitemapBody.lastIndexOf(marker) ||
      sitemapBody.indexOf(marker) > sitemapBody.indexOf("</urlset>")
    )
      throw new Error("Reviewed AMS sitemap artifact changed");
    sitemapBody = sitemapBody.replace(marker, replacement);
  }
  return sitemapBody;
}

export function assertReviewedSitemapInventory(
  parsed: ReturnType<typeof parseSitemap>,
  hostname: string,
  url: string,
  exactHost: boolean,
): void {
  const ams = DECLARATIONS.amsEvents;
  if (
    reviewedAmsEventsSitemap(hostname, url, exactHost) &&
    (parsed.kind !== "pages" ||
      parsed.locations.length !== ams.count ||
      parsed.locations.some((target) => !target.startsWith(ams.targetPrefix)))
  )
    throw new Error("Reviewed AMS event sitemap changed");
  const mdruKind = reviewedMdruSitemapKind(hostname, url, exactHost);
  if (
    mdruKind === "index" &&
    (parsed.kind !== "index" || JSON.stringify(parsed.locations) !== JSON.stringify(DECLARATIONS.mdru.children))
  )
    throw new Error("Reviewed MDRU sitemap children changed");
  if (mdruKind === "pages" && parsed.kind !== "pages") throw new Error("Reviewed MDRU sitemap child changed");
}

export function reviewedUserArchiveSitemap(
  observation: Observation,
  parsed: ReturnType<typeof parseSitemap>,
  hostname: string,
  url: string,
  exactHost: boolean,
): boolean {
  const { hostname: declaredHost, url: declaredUrl, targets } = DECLARATIONS.users;
  const reviewedUsers = exactHost && hostname === declaredHost && url === declaredUrl;
  if (
    reviewedUsers &&
    (parsed.kind !== "pages" ||
      observation.snapshot.requested_url !== url ||
      observation.snapshot.url !== url ||
      parsed.locations.length !== targets.length ||
      !targets.every((target) => parsed.locations.includes(target)))
  )
    throw new Error("Reviewed users sitemap changed");
  return reviewedUsers;
}

export function reviewedSitemapAttachment(
  sitemap: string,
  target: string,
  hostname: string,
): "query" | "permalink" | null {
  if (!/(?:^|\/)attachment-sitemap(?:\d+)?\.xml$/i.test(new URL(sitemap).pathname)) return null;
  const url = new URL(target);
  if (url.searchParams.size === 1 && /^\d+$/.test(url.searchParams.get("attachment_id") ?? "")) return "query";
  return DECLARATIONS.attachmentPermalinkHosts.includes(hostname) &&
    !url.search &&
    !url.hash &&
    url.pathname !== "/" &&
    url.pathname.endsWith("/")
    ? "permalink"
    : null;
}
