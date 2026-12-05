import { readFileSync } from "node:fs";
import { normalizeHost } from "../../host-crawl/urls.ts";

const cache = new Map<string, ReadonlySet<string>>();

/** Read a reviewed host allowlist from a policy declaration file. */
export function declaredHosts(file: URL, key: string): ReadonlySet<string> {
  const id = `${file.href}#${key}`;
  const cached = cache.get(id);
  if (cached) return cached;
  const raw: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw new Error(`Invalid policy declarations: ${file.pathname}`);
  const values = (raw as Record<string, unknown>)[key];
  if (!Array.isArray(values) || values.some((value) => typeof value !== "string" || normalizeHost(value) !== value))
    throw new Error(`Invalid host declaration: ${key}`);
  const declared = new Set(values as string[]);
  cache.set(id, declared);
  return declared;
}
