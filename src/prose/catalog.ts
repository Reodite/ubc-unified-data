import { REJECTED_HOSTS } from "../host-crawl/hosts/category-routing.ts";
import { rejectedPage } from "../host-crawl/hosts/page-rejections.ts";
import { facultyProseSources, type PublishedHost } from "./faculty.ts";
import { MIRROR_PROSE_SOURCES } from "./mirrors.ts";
import type { ProseSource } from "./model.ts";
import { LIVE_PROSE_SOURCES, PROSE_RETIRED } from "./sources.ts";

/** Curated student and shared-service sources, collected from their declared inventories. */
export function curatedProseSources(): ProseSource[] {
  return [...LIVE_PROSE_SOURCES, ...MIRROR_PROSE_SOURCES.map((definition) => definition.source)];
}

/** Curated sources plus one derived public source for every published or registered official host. */
export function proseSources(
  published: readonly PublishedHost[],
  registered: readonly string[] = [],
): ProseSource[] {
  const curated = curatedProseSources();
  // Rejected hosts and hosts whose homepage is a rejected page stay out even when a
  // registry or discovery run lists them again.
  const hosts = new Set(
    [...published.map((entry) => entry.hostname), ...registered].filter(
      (host) => !REJECTED_HOSTS.has(host) && rejectedPage(`https://${host}/`) === null,
    ),
  );
  const derived = [...hosts].sort().map((hostname) => ({ hostname }));
  return [...curated, ...facultyProseSources(derived, new Set(curated.map((source) => source.host)))].map(
    (source) => (PROSE_RETIRED[source.key] ? { ...source, retired: PROSE_RETIRED[source.key] } : source),
  );
}
