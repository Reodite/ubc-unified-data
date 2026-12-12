import { readFile } from "node:fs/promises";
import path from "node:path";
import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR, Output } from "../core/output.ts";
import { utcnow } from "../core/utils.ts";
import { object, string } from "../documents/source.ts";
import type { ProseSource } from "./model.ts";
import { signInFromReason } from "./signin.ts";

/** One host's pages that redirect to the sign-in, with the target the crawler refuses to follow. */
export interface SignInBlacklistRecord extends Record<string, unknown> {
  host: string;
  sign_in_url: string;
  count: number;
  urls: string[];
}

/**
 * Record every discovered page whose fetch ended at the CWL sign-in. The crawler skips these pages
 * on later runs: the target is refused and the page is excluded rather than counted as a failure.
 */
export async function writeSignInBlacklist(
  sources: readonly ProseSource[],
  root = DATA_DIR,
): Promise<SignInBlacklistRecord[]> {
  const records: SignInBlacklistRecord[] = [];
  for (const source of sources) {
    let inventory: unknown;
    try {
      inventory = await readChunkedArray(root, `prose/${source.key}/_inventory.json`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      continue;
    }
    if (!Array.isArray(inventory)) throw new Error(`Prose inventory must be an array: ${source.key}`);
    const urls = new Map<string, string>();
    let target: string | null = null;
    for (const entry of inventory) {
      const row = object(entry);
      const url = string(row.url);
      const reason = string(row.reason);
      if (!url || !reason) continue;
      const signIn = signInFromReason(reason);
      if (!signIn) continue;
      // Percent escapes differ in case between runs, so key each page by its normalized escape form.
      urls.set(
        url.replace(/%[0-9a-f]{2}/gi, (token) => token.toUpperCase()),
        url,
      );
      target ??= signIn;
    }
    if (!target) continue;
    const sorted = [...urls.values()].sort((a, b) => a.localeCompare(b, "en"));
    records.push({ host: source.host, sign_in_url: target, count: sorted.length, urls: sorted });
  }
  records.sort((a, b) => a.host.localeCompare(b.host, "en"));
  await new Output("prose", root).json("_signin-blacklist.json", {
    category: "prose",
    generated_at: utcnow(),
    campus_scope: "UBC Vancouver and shared UBC-wide sources",
    how_to_read:
      "One row per host with discovered pages that redirect to the UBC CWL single sign-on. The crawler reads this file and skips every listed page without a request; the page is recorded as excluded, not as a failure. `count` totals the affected pages.",
    total: records.reduce((sum, record) => sum + record.count, 0),
    hosts: records,
  });
  return records;
}

/** Read the pages the crawler must skip because they lead to the sign-in; an absent file lists none. */
export async function readSignInBlacklist(root = DATA_DIR): Promise<string[]> {
  let raw: string;
  try {
    raw = await readFile(path.join(root, "prose", "_signin-blacklist.json"), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const file = object(JSON.parse(raw));
  const pages: string[] = [];
  for (const entry of Array.isArray(file.hosts) ? file.hosts : []) {
    const row = object(entry);
    for (const url of Array.isArray(row.urls) ? row.urls : []) {
      const page = string(url);
      if (page) pages.push(page);
    }
  }
  return pages;
}
