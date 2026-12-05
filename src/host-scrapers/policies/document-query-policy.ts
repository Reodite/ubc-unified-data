import { readFileSync } from "node:fs";
import type { RequiredDocumentQuery, Snapshot } from "../../host-crawl/contracts.ts";
import { hostUrl, normalizeHost } from "../../host-crawl/urls.ts";
import { publicUbcUrl } from "../../prose/client.ts";

const DECLARATIONS: readonly RequiredDocumentQuery[] = Object.freeze(
  (
    JSON.parse(
      readFileSync(new URL("./declarations/required-document-queries.json", import.meta.url), "utf8"),
    ) as RequiredDocumentQuery[]
  ).map((entry) => Object.freeze(entry)),
);
const BY_HOST = new Map<string, readonly RequiredDocumentQuery[]>(
  DECLARATIONS.map((entry) => [entry.hostname, Object.freeze([entry])]),
);
const NO_QUERIES: readonly RequiredDocumentQuery[] = Object.freeze([]);

/** Return the immutable namespace policy; CMS membership cannot add or remove identities. */
export function requiredDocumentQueries(hostname: string): readonly RequiredDocumentQuery[] {
  return BY_HOST.get(hostname) ?? NO_QUERIES;
}

/** Reject undeclared identities and declarations copied across hostname boundaries. */
export function validateRequiredDocumentQueries(
  hostname: string,
  declarations: readonly RequiredDocumentQuery[] = NO_QUERIES,
): readonly RequiredDocumentQuery[] {
  const policy = requiredDocumentQueries(hostname);
  if (normalizeHost(hostname) !== hostname || declarations.length > policy.length)
    throw new Error("Invalid required query namespace declaration");
  for (const declaration of declarations) {
    if (
      declaration.hostname !== hostname ||
      publicUbcUrl(hostUrl(declaration.url, hostname)) !== declaration.url ||
      !new URL(declaration.url).search ||
      publicUbcUrl(hostUrl(declaration.sitemap, hostname)) !== declaration.sitemap ||
      new URL(declaration.sitemap).search ||
      !policy.some((entry) => entry.url === declaration.url && entry.sitemap === declaration.sitemap)
    )
      throw new Error("Invalid required query namespace declaration");
  }
  return declarations.length ? policy : NO_QUERIES;
}

/** Every observed identity touching a required selection must retain that exact selection. */
export function assertRequiredQueryIdentity(
  hostname: string,
  declarations: readonly RequiredDocumentQuery[],
  requested: string,
  snapshot: Snapshot,
): void {
  const identities = [
    requested,
    snapshot.requested_url,
    snapshot.url,
    ...(snapshot.redirects ?? []).flatMap((hop) => [hop.url, new URL(hop.location, hop.url).href]),
  ];
  for (const declaration of validateRequiredDocumentQueries(hostname, declarations)) {
    if (identities.includes(declaration.url) && identities.some((url) => url !== declaration.url))
      throw new Error(`Required query response lost its selected identity: ${declaration.url}`);
  }
}
