import { rejectedPage } from "../host-crawl/hosts/page-rejections.ts";

export const PROSE_AUDIENCES = ["undergraduate_and_shared", "public_institutional"] as const;

export type ProseAudience = (typeof PROSE_AUDIENCES)[number];

const ASSET =
  /\.(?:pdf|docx?|xlsx?|pptx?|zip|gz|png|jpe?g|gif|webp|svg|ico|mp[34]|mov|avi|ics|xml|json|csv|txt|nc|vdc|woff2?|ttf)$/i;
const PRIVATE_ROUTE =
  /^\/(?:wp-json|wp-admin|wp-login\.php|admin|user|login|login_required|signin|logout|saml|idp|auth|search|feed|tag|category|author|taxonomy)(?:\/|$)/i;
const FEED_SUFFIX = /\/(?:feed|rss|atom)\/?$/i;
const RECORD_ROUTE = /\/(?:profile|profiles|people|alumni-profile|alumni-profiles|event|events)(?:\/|$)/i;
const INTERSTITIAL_TITLE = /^(?:search|site search|log ?in|sign ?in|page not found|404)\b/i;
const OKANAGAN_HOST = /(?:^|\.)(?:ok\.ubc\.ca|ubco\.ca|okanagan\.ubc\.ca|smp\.med\.ubc\.ca)$|(?:^|\.)okanagan\./i;
const OKANAGAN_PATH = /(?:^|[/._-])(?:okanagan|ubco)(?=$|[/._-])/i;
const OKANAGAN_TITLE = /\b(?:UBC\s+)?Okanagan\b|\bUBCO\b/i;

/**
 * Accept public article prose on any UBC host and reject access controls, administration,
 * taxonomy routes, non-HTML attachments and individual profile/event records.
 */
export function publicProseScope(value: string, title = ""): string | null {
  const rejected = rejectedPage(value);
  if (rejected) return rejected;
  const url = new URL(value);
  if (OKANAGAN_HOST.test(url.hostname)) return "UBC Okanagan host is outside Vancouver scope.";
  let route = url.pathname.toLowerCase();
  try {
    route = decodeURIComponent(route);
  } catch {}
  if (OKANAGAN_PATH.test(route) || OKANAGAN_TITLE.test(title))
    return "UBC Okanagan content is outside Vancouver scope.";
  if (/\p{Cf}/u.test(route))
    return "URL contains invisible formatting characters rather than a canonical article address.";
  if (ASSET.test(route) || /^\/file\/[^/]+\/download(?:\/|$)/.test(route))
    return "Linked attachment rather than an HTML prose article; retained as a source link.";
  if (PRIVATE_ROUTE.test(route) || FEED_SUFFIX.test(route))
    return "Authentication, administration, search, taxonomy or feed route rather than an article.";
  if (RECORD_ROUTE.test(route)) return "Individual profile or event record rather than a prose article.";
  if (INTERSTITIAL_TITLE.test(title.trim())) return "Search, login or navigation interstitial rather than an article.";
  return null;
}

/**
 * Keep a source's public prose to the top-level path sections that define its collection scope.
 * Flat sites can also name individual root-level pages that carry program or admission content.
 */
export function pathSectionScope(sections: readonly string[], outsideNote: string, rootPages: readonly string[] = []) {
  const allowed = new Set(sections);
  const pages = new Set(rootPages.map((page) => page.replace(/^\/|\/$/g, "").toLowerCase()));
  return (value: string, title = ""): string | null => {
    const exclusion = publicProseScope(value, title);
    if (exclusion) return exclusion;
    const pathname = new URL(value).pathname;
    if (pathname === "/") return null;
    const [section, ...rest] = pathname.split("/").filter(Boolean);
    if (section && rest.length === 0 && pages.has(section.toLowerCase())) return null;
    return section && allowed.has(section.toLowerCase()) ? null : outsideNote;
  };
}
