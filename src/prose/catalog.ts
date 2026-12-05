import { facultyProseSources, type PublishedHost } from "./faculty.ts";
import { MIRROR_PROSE_SOURCES } from "./mirrors.ts";
import type { ProseSource } from "./model.ts";
import { LIVE_PROSE_SOURCES } from "./sources.ts";

/** Curated student and shared-service sources, collected from their declared inventories. */
export function curatedProseSources(): ProseSource[] {
  return [...LIVE_PROSE_SOURCES, ...MIRROR_PROSE_SOURCES.map((definition) => definition.source)];
}

/** Curated sources plus one derived public source for every published faculty host. */
export function proseSources(published: readonly PublishedHost[]): ProseSource[] {
  const curated = curatedProseSources();
  return [...curated, ...facultyProseSources(published, new Set(curated.map((source) => source.host)))];
}
