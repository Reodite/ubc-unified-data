import { normalizeHost } from "../host-crawl/urls.ts";
import { publicUbcUrl } from "./client.ts";
import type { ProseSource } from "./model.ts";
import { publicProseScope } from "./scope.ts";

export interface PublishedHost {
  hostname: string;
}

/** Accept only sorted-unique public hostnames from the published host registry. */
export function assertPublishedHosts(value: unknown): PublishedHost[] {
  if (!Array.isArray(value)) throw new Error("Published host registry must be an array");
  const hostnames = value.map((entry) => {
    if (!entry || typeof entry !== "object") throw new Error("Published host entry must be an object");
    const hostname = (entry as { hostname?: unknown }).hostname;
    if (typeof hostname !== "string" || normalizeHost(hostname) !== hostname)
      throw new Error(`Published host entry needs a normalized hostname: ${String(hostname)}`);
    return hostname;
  });
  if (new Set(hostnames).size !== hostnames.length) throw new Error("Duplicate published hostname");
  return value as PublishedHost[];
}

/**
 * Derive one public prose source per published host that curated sources do not already cover.
 * Every host uses the same discovery and scope rules, so adding a host to the registry adds it here.
 */
export function facultyProseSources(
  published: readonly PublishedHost[],
  coveredHosts: ReadonlySet<string> = new Set(),
): ProseSource[] {
  const hostnames = new Set(published.map((entry) => normalizeHost(entry.hostname)));
  const sources: ProseSource[] = [];
  for (const hostname of [...hostnames].sort()) {
    if (coveredHosts.has(hostname)) continue;
    const home = `https://${hostname}/`;
    publicUbcUrl(home);
    sources.push({
      key: hostname,
      // The site's own name replaces this in the index when its homepage title names it.
      title: hostname,
      host: hostname,
      campus: "vancouver",
      strategy: "auto",
      audience: "public_institutional",
      scope: publicProseScope,
      roots: [home],
    });
  }
  return sources;
}
