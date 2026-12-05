/**
 * Explicit page exclusions shared by the prose and document crawlers. Hosts are rejected
 * wholesale through `HOST_REJECTIONS`; this list records individual pages dropped for
 * reasons that do not follow from a general scope rule, so later discovery cannot re-add them.
 */
export interface PageRejection {
  hostname: string;
  /** Anchored regular expression source matched against the decoded pathname. */
  path_pattern: string;
  reason: string;
}

export const PAGE_REJECTIONS: readonly PageRejection[] = [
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
];

const COMPILED = PAGE_REJECTIONS.map((entry) => {
  if (!/^[a-z0-9][a-z0-9.-]*\.ubc\.ca$/.test(entry.hostname))
    throw new Error(`Page rejection requires a canonical UBC hostname: ${entry.hostname}`);
  if (!entry.path_pattern.startsWith("^"))
    throw new Error(`Page rejection path must be anchored: ${entry.path_pattern}`);
  if (!entry.reason.trim()) throw new Error(`Page rejection requires a reason: ${entry.hostname}`);
  return { hostname: entry.hostname, pattern: new RegExp(entry.path_pattern), reason: entry.reason };
});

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
  for (const entry of COMPILED)
    if (entry.hostname === hostname && entry.pattern.test(pathname)) return entry.reason;
  return null;
}
