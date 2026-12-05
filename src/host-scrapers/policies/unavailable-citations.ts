import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import type { Observation } from "../../host-crawl/contracts.ts";
import { hostUrl } from "../../host-crawl/urls.ts";
import { normalizedText as normalized } from "../../scraping/html.ts";

export type CitationWitness = readonly [
  sourcePath: string,
  sourceSnapshotSha256: string,
  targetSlugs: readonly string[],
];

interface ImageOnlyCitation {
  path: string;
  slug: string;
  imageClass: string;
  src: string;
}

interface CitationDeclarations {
  hostname: string;
  labels: Readonly<Record<string, readonly string[]>>;
  witnesses: readonly CitationWitness[];
  imageOnly: readonly ImageOnlyCitation[];
}

const DECLARATIONS: CitationDeclarations = JSON.parse(
  readFileSync(new URL("./declarations/reviewed-citations.json", import.meta.url), "utf8"),
);

const digest = (observation: Observation) =>
  createHash("sha256").update(JSON.stringify(observation.snapshot)).digest("hex");

/** Return unavailable profile links backed by the exact reviewed source observation and link context. */
export function discoverReviewedCitationLinks(
  observation: Observation,
  value: string,
  witnesses: readonly CitationWitness[] = DECLARATIONS.witnesses,
): string[] {
  if (
    value !== DECLARATIONS.hostname ||
    observation.snapshot.status !== 200 ||
    observation.snapshot.requested_url !== observation.snapshot.url
  )
    return [];
  const origin = `https://${DECLARATIONS.hostname}`;
  const sourceUrl = hostUrl(observation.snapshot.url, DECLARATIONS.hostname);
  const snapshotSha = digest(observation);
  const $ = load(observation.snapshot.body);
  const found = new Set<string>();
  for (const [path, expectedSha, targets] of witnesses) {
    if (sourceUrl !== `${origin}${path}` || snapshotSha !== expectedSha) continue;
    for (const slug of targets) {
      if (!Object.hasOwn(DECLARATIONS.labels, slug)) throw new Error("Unknown reviewed citation target");
      const target = `${origin}/people/${slug}/`;
      const matches = $("a[href]")
        .toArray()
        .filter((node) => {
          try {
            return hostUrl($(node).attr("href")!, DECLARATIONS.hostname, sourceUrl) === target;
          } catch {
            return false;
          }
        });
      if (!matches.length) throw new Error("Reviewed unavailable citation is missing");
      for (const node of matches) {
        const anchor = $(node);
        const text = normalized(anchor.text());
        const parent = anchor.parent().prop("tagName")?.toLowerCase();
        if (!["p", "span", "li", "h2"].includes(parent ?? ""))
          throw new Error("Reviewed unavailable citation context changed");
        if (!text) {
          const image = anchor.children("img");
          const expected = DECLARATIONS.imageOnly.find((item) => item.path === path && item.slug === slug);
          if (
            !expected ||
            image.length !== 1 ||
            anchor.children().length !== 1 ||
            !image.hasClass(expected.imageClass) ||
            image.attr("src") !== expected.src
          )
            throw new Error("Reviewed unavailable citation context changed");
        } else if (!DECLARATIONS.labels[slug]!.includes(text)) {
          throw new Error("Reviewed unavailable citation label changed");
        }
      }
      found.add(target);
    }
  }
  return [...found].sort();
}
