import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import type { Observation } from "../../host-crawl/contracts.ts";
import { hostUrl, normalizeHost } from "../../host-crawl/urls.ts";
import { normalizedText as text } from "../../scraping/html.ts";

export interface ReviewedUnavailableLink {
  hostname: string;
  sourceUrl: string;
  sourceSnapshotSha256: string;
  targetUrl: string;
  anchorText: string;
  labelText: string;
  labelClass: string;
}

const reviewedUnavailableLinks: readonly ReviewedUnavailableLink[] = Object.freeze(
  JSON.parse(readFileSync(new URL("./declarations/reviewed-unavailable-links.json", import.meta.url), "utf8")),
);

const snapshotDigest = (observation: Observation) =>
  createHash("sha256").update(JSON.stringify(observation.snapshot)).digest("hex");

/** Return only unavailable citations backed by the exact reviewed source observation and link context. */
export function discoverReviewedUnavailableLinks(
  observation: Observation,
  value: string,
  declarations: readonly ReviewedUnavailableLink[] = reviewedUnavailableLinks,
): string[] {
  const hostname = normalizeHost(value);
  const sourceUrl = hostUrl(observation.snapshot.url, hostname);
  const digest = snapshotDigest(observation);
  const $ = load(observation.snapshot.body);
  const targets = new Set<string>();
  for (const declaration of declarations) {
    if (
      declaration.hostname !== hostname ||
      declaration.sourceUrl !== sourceUrl ||
      declaration.sourceSnapshotSha256 !== digest
    )
      continue;
    const targetUrl = hostUrl(declaration.targetUrl, hostname);
    const matches = $("a[href]")
      .toArray()
      .filter((node) => {
        try {
          const anchor = $(node);
          const label = anchor.prev();
          return (
            hostUrl(anchor.attr("href")!, hostname, sourceUrl) === targetUrl &&
            text(anchor.text()) === declaration.anchorText &&
            label.hasClass(declaration.labelClass) &&
            text(label.text()) === declaration.labelText
          );
        } catch {
          return false;
        }
      });
    if (matches.length !== 1) throw new Error("Reviewed unavailable citation evidence is ambiguous");
    targets.add(targetUrl);
  }
  return [...targets].sort();
}
