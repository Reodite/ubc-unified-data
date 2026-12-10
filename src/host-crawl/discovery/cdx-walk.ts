import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { inflateSync } from "node:zlib";
import { DATA_DIR } from "../../core/output.ts";

/** The Wayback CDX query this walk resumes; `limit` is rewritten when a window size changes. */
export const CDX_QUERY =
  "url=ubc.ca&matchType=domain&output=json&fl=original&collapse=urlkey&filter=statuscode:200&limit=60000&showResumeKey=true";

export const CDX_ENDPOINT = "https://web.archive.org/cdx/search/cdx";

export const CDX_CURSOR_FILE = path.join(DATA_DIR, "cdx-cursor.json");

/** A recorded end of the CDX index; `final_url` is the last row the index returned. */
export interface CdxIndexEnd {
  exhausted: true;
  final_rows_walked: number;
  final_window_rows: number;
  final_url: string;
  final_urlkey?: string;
  verified_at: string;
}

/** The stored walk position. `resume_key` advances only after a window returns a key. */
export interface CdxCursorState {
  channel: string;
  query: string;
  resume_key: string;
  last_urlkey: string;
  last_url: string;
  rows_walked: number;
  updated_at: string;
  index_end?: CdxIndexEnd;
}

/** One CDX response: the URLs it returned and the key for the next window, or null at the end. */
export interface CdxWindow {
  rows: string[];
  resumeKey: string | null;
}

export class CdxCursorError extends Error {
  override name = "CdxCursorError";
}

const STATE_KEYS = ["channel", "query", "resume_key", "last_urlkey", "last_url", "rows_walked", "updated_at"] as const;

function count(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0)
    throw new CdxCursorError(`CDX cursor ${field} must be a non-negative integer`);
  return value;
}

function text(value: unknown, field: string): string {
  if (typeof value !== "string" || !value) throw new CdxCursorError(`CDX cursor ${field} must be a non-empty string`);
  return value;
}

function indexEnd(value: unknown): CdxIndexEnd {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new CdxCursorError("CDX cursor index_end must be an object");
  const row = value as Record<string, unknown>;
  if (row.exhausted !== true) throw new CdxCursorError("CDX cursor index_end must record exhausted: true");
  const end: CdxIndexEnd = {
    exhausted: true,
    final_rows_walked: count(row.final_rows_walked, "index_end.final_rows_walked"),
    final_window_rows: count(row.final_window_rows, "index_end.final_window_rows"),
    final_url: text(row.final_url, "index_end.final_url"),
    verified_at: text(row.verified_at, "index_end.verified_at"),
  };
  if (row.final_urlkey !== undefined) end.final_urlkey = text(row.final_urlkey, "index_end.final_urlkey");
  return end;
}

/** Parse a stored walk position, rejecting a state that could resume from an unknown point. */
export function parseCdxCursor(value: unknown): CdxCursorState {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new CdxCursorError("CDX cursor must be an object");
  const row = value as Record<string, unknown>;
  for (const key of STATE_KEYS) if (!(key in row)) throw new CdxCursorError(`CDX cursor is missing ${key}`);
  const state: CdxCursorState = {
    channel: text(row.channel, "channel"),
    query: text(row.query, "query"),
    resume_key: text(row.resume_key, "resume_key"),
    last_urlkey: text(row.last_urlkey, "last_urlkey"),
    last_url: text(row.last_url, "last_url"),
    rows_walked: count(row.rows_walked, "rows_walked"),
    updated_at: text(row.updated_at, "updated_at"),
  };
  if (row.index_end !== undefined) state.index_end = indexEnd(row.index_end);
  return state;
}

export async function readCdxCursor(file: string = CDX_CURSOR_FILE): Promise<CdxCursorState> {
  return parseCdxCursor(JSON.parse(await readFile(file, "utf8")));
}

/** Write the position through a sibling file so an interrupted run cannot truncate it. */
export async function writeCdxCursor(state: CdxCursorState, file: string = CDX_CURSOR_FILE): Promise<void> {
  const temporary = `${file}.tmp`;
  await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`);
  await rename(temporary, file);
}

/** Decode a CDX resume key into the urlkey and timestamp it carries. */
export function decodeResumeKey(key: string): { urlkey: string; timestamp: string } {
  let decoded: string;
  try {
    decoded = inflateSync(Buffer.from(key, "base64url")).toString("utf8");
  } catch {
    throw new CdxCursorError("CDX resume key is not a deflated base64 key");
  }
  const parts = decoded.trim().split(/\s+/);
  if (parts.length !== 2 || !parts[0] || !parts[1])
    throw new CdxCursorError("CDX resume key does not carry a urlkey and timestamp");
  return { urlkey: parts[0], timestamp: parts[1] };
}

/** The request URL for one window after `resumeKey`. */
export function cdxWindowUrl(resumeKey: string, limit: number): string {
  return `${CDX_ENDPOINT}?url=ubc.ca&matchType=domain&output=json&fl=original&collapse=urlkey&filter=statuscode:200&limit=${limit}&showResumeKey=true&resumeKey=${encodeURIComponent(resumeKey)}`;
}

/** Parse a CDX response: one URL per row, then an optional resume key in its own row. */
export function parseCdxWindow(body: string): CdxWindow {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new CdxCursorError("CDX response is not JSON");
  }
  if (!Array.isArray(parsed) || parsed.length === 0) throw new CdxCursorError("CDX response is not a row array");
  const rows: string[] = [];
  let resumeKey: string | null = null;
  for (const entry of parsed) {
    if (!Array.isArray(entry) || entry.length !== 1 || typeof entry[0] !== "string") continue;
    const value = entry[0];
    if (value === "original") continue;
    if (value.startsWith("http")) rows.push(value);
    else resumeKey = value.trim() || null;
  }
  return { rows, resumeKey };
}

export type CdxFetchWindow = (resumeKey: string, limit: number) => Promise<CdxWindow>;

export interface CdxWalkOptions {
  file?: string;
  fetchWindow: CdxFetchWindow;
  limit?: number;
  maxWindows?: number;
  now?: () => string;
  onWindow?: (window: { windows: number; rows: number; rowsWalked: number; next: boolean; last: string }) => void;
}

export interface CdxWalkResult {
  /** `exhausted` means the index end is known; `stopped` means the walk paused with a key still stored. */
  status: "exhausted" | "stopped";
  rowsRead: number;
  rowsWalked: number;
  storedRowsWalked: number;
  windows: number;
  finalUrl: string | null;
  indexEnd: CdxIndexEnd | null;
  hosts: string[];
}

function hostname(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Resume the CDX walk from a stored position. A recorded index end returns at once without a request;
 * otherwise each window advances the stored key, and a window without a key records the end.
 */
export async function walkCdx(options: CdxWalkOptions): Promise<CdxWalkResult> {
  const file = options.file ?? CDX_CURSOR_FILE;
  const limit = options.limit ?? 60000;
  const maxWindows = Math.max(1, options.maxWindows ?? 10);
  const now = options.now ?? (() => new Date().toISOString().replace(/\.\d{3}Z$/, "Z"));
  const state = await readCdxCursor(file);
  const storedRowsWalked = state.rows_walked;
  if (state.index_end) {
    return {
      status: "exhausted",
      rowsRead: 0,
      rowsWalked: storedRowsWalked,
      storedRowsWalked,
      windows: 0,
      finalUrl: state.index_end.final_url,
      indexEnd: state.index_end,
      hosts: [],
    };
  }

  const hosts = new Set<string>();
  let rowsRead = 0;
  let windows = 0;
  while (windows < maxWindows) {
    const window = await options.fetchWindow(state.resume_key, limit);
    windows++;
    rowsRead += window.rows.length;
    state.rows_walked += window.rows.length;
    for (const row of window.rows) {
      const host = hostname(row);
      if (host) hosts.add(host);
    }
    const last = window.rows.at(-1) ?? state.last_url;
    state.last_url = last;
    state.updated_at = now();
    options.onWindow?.({
      windows,
      rows: window.rows.length,
      rowsWalked: state.rows_walked,
      next: Boolean(window.resumeKey),
      last,
    });
    if (!window.resumeKey) {
      state.index_end = {
        exhausted: true,
        final_rows_walked: state.rows_walked,
        final_window_rows: window.rows.length,
        final_url: last,
        verified_at: now(),
      };
      await writeCdxCursor(state, file);
      return {
        status: "exhausted",
        rowsRead,
        rowsWalked: state.rows_walked,
        storedRowsWalked,
        windows,
        finalUrl: last,
        indexEnd: state.index_end,
        hosts: [...hosts].sort(),
      };
    }
    state.resume_key = window.resumeKey;
    state.last_urlkey = decodeResumeKey(window.resumeKey).urlkey;
    state.query = state.query.replace(/limit=\d+/, `limit=${limit}`);
    await writeCdxCursor(state, file);
  }
  return {
    status: "stopped",
    rowsRead,
    rowsWalked: state.rows_walked,
    storedRowsWalked,
    windows,
    finalUrl: state.last_url,
    indexEnd: null,
    hosts: [...hosts].sort(),
  };
}
