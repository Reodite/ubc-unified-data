const PAGE_REJECTIONS: readonly { hostname: string; path_pattern: string; reason: string }[] = [
  {
    hostname: "www.belkin.ubc.ca",
    path_pattern: "^/my-account/?$",
    reason: "Account and collection-list tooling rather than public prose.",
  },
  {
    hostname: "www.belkin.ubc.ca",
    path_pattern: "^/style-guide/?$",
    reason: "Internal website style guide rather than public gallery prose.",
  },
  {
    hostname: "www.belkin.ubc.ca",
    path_pattern: "^/the-belkin-website-style-guide/?$",
    reason: "Internal website style guide rather than public gallery prose.",
  },
  {
    hostname: "lddi.educ.ubc.ca",
    path_pattern: "^/calendar(?:/|$)",
    reason: "Event calendar archive or taxonomy route rather than a prose article.",
  },
  {
    hostname: "www.cs.ubc.ca",
    path_pattern: "^/news-events/calendar(?:/|$)",
    reason: "Event calendar archive or taxonomy route rather than a prose article.",
  },
];

const COMPILED_REJECTIONS = PAGE_REJECTIONS.map((entry) => ({
  hostname: entry.hostname,
  pattern: new RegExp(entry.path_pattern),
  reason: entry.reason,
}));

/** Return the recorded reason when a URL matches a page rejection, or null. */
export function rejectedPage(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {}
  for (const entry of COMPILED_REJECTIONS)
    if (entry.hostname === hostname && entry.pattern.test(pathname)) return entry.reason;
  return null;
}

const ASSET =
  /\.(?:pdf|docx?|xlsx?|pptx?|key|odp|dvi|ps|eps|saveme|twb|twbx|zip|gz|tgz|bz2|xz|7z|rar|tar|jar|class|png|jpe?g|gif|webp|bmp|ppm|pgm|pbm|pfm|exr|heic|tiff?|svg|ico|mp[34]|mpg|mpeg|mov|avi|divx|m4a|wav|ogg|flac|webm|pencast|ics|xml|json|csv|tsv|txt|dat|pdsi|nc|vdc|mat|npy|h5|bin|woff2?|ttf)$/i;
const PRIVATE_ROUTE =
  /^\/(?:wp-json|wp-admin|wp-login\.php|admin|user|login|login_required|signin|logout|saml|idp|auth|search|feed|tag|category|author|taxonomy)(?:\/|$)/i;
const FEED_SUFFIX = /\/(?:feed|rss|atom)\/?$/i;
const RECORD_ROUTE = /\/(?:profile|profiles|people|alumni-profile|alumni-profiles|event|events)(?:\/|$)/i;
const INTERSTITIAL_TITLE = /^(?:search|site search|log ?in|sign ?in|page not found|404)\b/i;
const OKANAGAN_HOST = /(?:^|\.)(?:ok\.ubc\.ca|ubco\.ca|okanagan\.ubc\.ca|smp\.med\.ubc\.ca)$|(?:^|\.)okanagan\./i;
const OKANAGAN_PATH = /(?:^|[/._-])(?:okanagan|ubco)(?=$|[/._-])/i;
const OKANAGAN_TITLE = /\b(?:UBC\s+)?Okanagan\b|\bUBCO\b/i;

/**
 * Accept public article pages on any UBC host and reject access controls, administration,
 * taxonomy routes, non-page attachments, and individual profile/event records.
 */
export function publicPageScope(value: string, title = ""): string | null {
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
 * Keep a host's public pages to the top-level path sections that define its collection scope.
 * Flat sites can also name individual root-level pages that carry program or admission content.
 */
export function pathSectionScope(sections: readonly string[], outsideNote: string, rootPages: readonly string[] = []) {
  const allowed = new Set(sections);
  const pages = new Set(rootPages.map((page) => page.replace(/^\/|\/$/g, "").toLowerCase()));
  return (value: string, title = ""): string | null => {
    const exclusion = publicPageScope(value, title);
    if (exclusion) return exclusion;
    const pathname = new URL(value).pathname;
    if (pathname === "/") return null;
    const [section, ...rest] = pathname.split("/").filter(Boolean);
    if (section && rest.length === 0 && pages.has(section.toLowerCase())) return null;
    return section && allowed.has(section.toLowerCase()) ? null : outsideNote;
  };
}
