import { readFileSync } from "node:fs";
import { load } from "cheerio";
import type { Observation } from "../../host-crawl/contracts.ts";
import { hostUrl, normalizeHost } from "../../host-crawl/urls.ts";

const NON_DOCUMENT_TYPES = new Set([
  "attachment",
  "elementor_library",
  "elementor_snippet",
  "foundry_comp_block",
  "jp_act_log_event",
  "nav_menu_item",
  "wp_block",
  "wp_template",
  "wp_template_part",
  "wp_navigation",
  "wp_font_family",
  "wp_font_face",
  "wp_global_styles",
  "view",
  "view-template",
  "wpcf7_contact_form",
]);

const DECISIONS = ["non-document", "search-control", "missing-location", "corroborate"] as const;

type RecordDecision = (typeof DECISIONS)[number];

interface TypeExpectation {
  name: string;
  hasArchive: string | boolean;
  /** Defaults to the type key; WordPress core pages expose "pages". */
  restBase?: string;
  /** Whether the CMS advertises a public GET route for this type. */
  route?: "required" | "forbidden";
}

interface RecordDeclaration {
  id: number;
  type: string;
  url: string;
  title: string;
  decision: RecordDecision;
}

interface OmitDeclaration {
  id: number;
  type: string;
  url: string;
  title: string;
  modified: string;
  requires: number;
}

interface HostPolicy {
  nonDocumentTypes?: Record<string, TypeExpectation>;
  types?: Record<string, TypeExpectation>;
  records?: RecordDeclaration[];
  omit?: OmitDeclaration[];
}

interface PolicyFile {
  hosts: Record<string, HostPolicy>;
  recurringEvents?: {
    hosts: string[];
    type: { name: string; slug: string; hasArchive: string; restBase: string };
  };
}

interface PolicyEvidence {
  types: Record<string, unknown>;
  routes: Record<string, unknown>;
  object(value: unknown): Record<string, unknown>;
  link(value: unknown, relation: string): string;
  routeUrl(key: string): string;
}

export interface WordpressTypeEvidence {
  type: string;
  definition: Record<string, unknown>;
  namespace: string;
  restBase: string;
  collection: string;
}

export type WordpressRowDecision = "document" | "non-document" | "search-control" | "missing-location";

export interface WordpressCollectionPolicy {
  readonly allowIdenticalRecurrences: boolean;
  beforeNormalizeRow(row: Record<string, unknown>, id: number): "normalize" | "omit";
  row(row: Record<string, unknown>, id: number, url: string): WordpressRowDecision;
  complete(): void;
}

export interface WordpressDiscoveryPolicy {
  isNonDocumentType(key: string): boolean;
  collection(evidence: WordpressTypeEvidence): WordpressCollectionPolicy;
}

function record(value: unknown, context: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`Invalid ${context}`);
  return value as Record<string, unknown>;
}

function text(value: unknown, context: string): string {
  if (typeof value !== "string") throw new Error(`Invalid ${context}`);
  return value;
}

function expectations(value: unknown): Record<string, TypeExpectation> {
  const result: Record<string, TypeExpectation> = {};
  for (const [key, raw] of Object.entries(record(value, "type expectations"))) {
    const entry = record(raw, `type expectation ${key}`);
    if (typeof entry.hasArchive !== "string" && typeof entry.hasArchive !== "boolean")
      throw new Error(`Invalid type expectation ${key}`);
    result[key] = {
      name: text(entry.name, `type expectation ${key} name`),
      hasArchive: entry.hasArchive,
      ...(entry.restBase === undefined ? {} : { restBase: text(entry.restBase, `type expectation ${key} rest base`) }),
      ...(entry.route === undefined
        ? {}
        : entry.route === "required" || entry.route === "forbidden"
          ? { route: entry.route }
          : (() => {
              throw new Error(`Invalid type expectation ${key} route`);
            })()),
    };
  }
  return result;
}

function records(value: unknown): RecordDeclaration[] {
  if (!Array.isArray(value)) throw new Error("Invalid record declarations");
  const seen = new Set<string>();
  return value.map((raw) => {
    const entry = record(raw, "record declaration");
    const id = entry.id;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid record id");
    if (!DECISIONS.includes(entry.decision as RecordDecision)) throw new Error("Invalid record decision");
    const declaration: RecordDeclaration = {
      id,
      type: text(entry.type, "record type"),
      url: text(entry.url, "record URL"),
      title: text(entry.title, "record title"),
      decision: entry.decision as RecordDecision,
    };
    const key = `${declaration.type}:${declaration.id}`;
    if (seen.has(key)) throw new Error(`Duplicate record declaration: ${key}`);
    seen.add(key);
    return declaration;
  });
}

function omissions(value: unknown): OmitDeclaration[] {
  if (!Array.isArray(value)) throw new Error("Invalid omission declarations");
  return value.map((raw) => {
    const entry = record(raw, "omission declaration");
    const id = entry.id;
    const requires = entry.requires;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid omission id");
    if (typeof requires !== "number" || !Number.isSafeInteger(requires) || requires <= 0)
      throw new Error("Invalid omission prerequisite");
    return {
      id,
      type: text(entry.type, "omission type"),
      url: text(entry.url, "omission URL"),
      title: text(entry.title, "omission title"),
      modified: text(entry.modified, "omission modification"),
      requires,
    };
  });
}

/** Load reviewed type and record decisions once; malformed data fails at module load. */
export function loadWordpressPolicyFile(bytes: Uint8Array): PolicyFile {
  const root = record(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), "policy file");
  const hosts: Record<string, HostPolicy> = {};
  for (const [hostname, raw] of Object.entries(record(root.hosts, "policy hosts"))) {
    if (normalizeHost(hostname) !== hostname) throw new Error(`Invalid policy hostname: ${hostname}`);
    const entry = record(raw, `policy host ${hostname}`);
    const policy: HostPolicy = {};
    if (entry.nonDocumentTypes) policy.nonDocumentTypes = expectations(entry.nonDocumentTypes);
    if (entry.types) policy.types = expectations(entry.types);
    if (entry.records) policy.records = records(entry.records);
    if (entry.omit) policy.omit = omissions(entry.omit);
    hosts[hostname] = policy;
  }
  let recurringEvents: PolicyFile["recurringEvents"];
  if (root.recurringEvents !== undefined) {
    const value = record(root.recurringEvents, "recurring events");
    const type = record(value.type, "recurring event type");
    if (!Array.isArray(value.hosts) || value.hosts.some((host) => typeof host !== "string"))
      throw new Error("Invalid recurring event hosts");
    recurringEvents = {
      hosts: value.hosts as string[],
      type: {
        name: text(type.name, "recurring event name"),
        slug: text(type.slug, "recurring event slug"),
        hasArchive: text(type.hasArchive, "recurring event archive"),
        restBase: text(type.restBase, "recurring event rest base"),
      },
    };
  }
  return { hosts, ...(recurringEvents ? { recurringEvents } : {}) };
}

const POLICY = loadWordpressPolicyFile(readFileSync(new URL("./declarations/wordpress-records.json", import.meta.url)));

function assertTypeExpectation(key: string, definition: Record<string, unknown>, expected: TypeExpectation): void {
  if (
    definition.name !== expected.name ||
    definition.slug !== key ||
    definition.has_archive !== expected.hasArchive ||
    definition.rest_namespace !== "wp/v2" ||
    definition.rest_base !== (expected.restBase ?? key)
  )
    throw new Error(`Reviewed CMS type changed: ${key}`);
}

function hasSourceSearchControl(homepage: Observation, hostname: string): boolean {
  const $ = load(homepage.snapshot.body);
  const forms = $("form")
    .toArray()
    .filter((node) => {
      const form = $(node);
      const action = form.attr("action");
      if (form.attr("method")?.toLowerCase() !== "get" || !action) return false;
      try {
        return (
          hostUrl(action, hostname, homepage.snapshot.url) === `https://${hostname}/` &&
          form.find('input[name="s"][type="text"]').length === 1
        );
      } catch {
        return false;
      }
    });
  return forms.length === 1;
}

/** Apply reviewed type and record decisions without assuming observed inventory counts or timestamps. */
export function createWordpressDiscoveryPolicy(
  hostname: string,
  homepage: Observation,
  { types, routes, object, link, routeUrl }: PolicyEvidence,
): WordpressDiscoveryPolicy {
  const declared = POLICY.hosts[hostname] ?? {};
  // Witnesses span every type collection so an omit prerequisite can come from another type.
  const observed = new Set<number>();

  return {
    isNonDocumentType(key) {
      if (NON_DOCUMENT_TYPES.has(key)) return true;
      const expected = declared.nonDocumentTypes?.[key];
      if (!expected) return false;
      const hasRoute = Object.hasOwn(routes, `/wp/v2/${key}`);
      if (expected.route === "forbidden" ? hasRoute : !hasRoute) return false;
      const definition = object(types[key]);
      assertTypeExpectation(key, definition, expected);
      const endpoint = `https://${hostname}/wp-json/wp/v2/${key}`;
      if (link(definition, "wp:items") !== endpoint) throw new Error(`Reviewed CMS type links changed: ${key}`);
      if (expected.route === "required" && routeUrl(`/wp/v2/${key}`) !== endpoint)
        throw new Error(`Reviewed CMS type links changed: ${key}`);
      return true;
    },
    collection({ type, definition, namespace, restBase, collection }) {
      const expected = declared.types?.[type];
      if (expected) {
        if (definition.slug !== type || namespace !== "wp/v2") throw new Error(`Reviewed CMS type changed: ${type}`);
        assertTypeExpectation(type, definition, expected);
      }
      const typeRecords = (declared.records ?? []).filter((entry) => entry.type === type);
      const recordsById = new Map(typeRecords.map((entry) => [`${entry.type}:${entry.id}`, entry]));
      const recordsByUrl = new Map<string, RecordDeclaration[]>();
      for (const entry of typeRecords) recordsByUrl.set(entry.url, [...(recordsByUrl.get(entry.url) ?? []), entry]);
      const recurring = POLICY.recurringEvents;
      const allowIdenticalRecurrences = Boolean(
        recurring?.hosts.includes(hostname) &&
        type === recurring.type.slug &&
        definition.name === recurring.type.name &&
        definition.has_archive === recurring.type.hasArchive &&
        namespace === "wp/v2" &&
        restBase === recurring.type.restBase &&
        collection === `https://${hostname}/wp-json/wp/v2/${recurring.type.restBase}`,
      );
      return {
        allowIdenticalRecurrences,
        beforeNormalizeRow(row, id) {
          for (const omission of declared.omit ?? []) {
            if (
              omission.id === id &&
              omission.type === type &&
              row.link === omission.url &&
              row.modified_gmt === omission.modified &&
              object(row.title).rendered === omission.title &&
              observed.has(omission.requires)
            )
              return "omit";
          }
          return "normalize";
        },
        row(row, id, url) {
          const declaration = recordsById.get(`${type}:${id}`) ?? recordsByUrl.get(url)?.[0];
          if (!declaration) return "document";
          if (
            declaration.type !== type ||
            declaration.id !== id ||
            declaration.url !== url ||
            object(row.title).rendered !== declaration.title
          )
            throw new Error("Reviewed CMS record identity changed");
          if (declaration.decision === "search-control" && !hasSourceSearchControl(homepage, hostname))
            throw new Error("Reviewed search control lacks its source form");
          observed.add(id);
          return declaration.decision === "corroborate" ? "document" : declaration.decision;
        },
        complete() {
          for (const declaration of typeRecords) {
            if (declaration.decision !== "corroborate" && !observed.has(declaration.id))
              throw new Error("Reviewed CMS record inventory changed");
          }
        },
      };
    },
  };
}
