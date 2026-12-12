/** Split large JSON indexes into numbered chunks with a small pointer at the canonical path. */

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { stringifyJson } from "./serialization.ts";

/** Each chunk stays at or below this many bytes (10 MB decimal). */
export const CHUNK_BYTES = 10_000_000;

export interface ChunkFile {
  path: string;
  payload: unknown;
}

interface Pointer {
  parts: number;
  chunks: string[];
}

/** Chunk path for part 1..parts, e.g. `manifest.001.json`. */
export function chunkRelPath(relpath: string, part: number): string {
  const stem = relpath.endsWith(".json") ? relpath.slice(0, -".json".length) : relpath;
  return `${stem}.${String(part).padStart(3, "0")}.json`;
}

function isPointer(value: unknown): value is Pointer {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    Number.isInteger(record.parts) &&
    (record.parts as number) > 0 &&
    Array.isArray(record.chunks) &&
    record.chunks.length === record.parts &&
    record.chunks.every((chunk) => typeof chunk === "string")
  );
}

function byteSize(payload: unknown, indent: number | null = 2): number {
  return Buffer.byteLength(stringifyJson(payload, indent));
}

/**
 * Greedily pack record entries into chunks whose serialized payload stays at or
 * below `chunkBytes`, then prove every final chunk before returning it.
 */
export function splitRecordEntries(
  header: Record<string, unknown>,
  field: string,
  entries: Array<[string, unknown]>,
  chunkBytes = CHUNK_BYTES,
  label = "JSON index",
  allowOversizedEntry = false,
): Array<Array<[string, unknown]>> {
  const payload = (group: Array<[string, unknown]>, part: number, parts: number): Record<string, unknown> => ({
    ...header,
    part,
    parts,
    [field]: Object.fromEntries(group),
  });
  const groupBytes = (group: Array<[string, unknown]>, part: number, parts: number): number =>
    byteSize(payload(group, part, parts));
  const entryBytes = ([key, value]: [string, unknown]): number => {
    const text = stringifyJson({ [key]: value }, 2);
    return Buffer.byteLength(text) + 2 * (text.split("\n").length - 1);
  };
  const base = groupBytes([], 1, 1) + 8;
  const groups: Array<Array<[string, unknown]>> = [];
  let group: Array<[string, unknown]> = [];
  let size = base;
  for (const entry of entries) {
    const bytes = entryBytes(entry);
    if (groupBytes([entry], 1, 1) > chunkBytes) {
      if (!allowOversizedEntry) throw new Error(`${label} entry ${entry[0]} exceeds ${chunkBytes} bytes`);
      // A record that cannot be split still has to be described, so it is written alone.
      if (group.length) {
        groups.push(group);
        group = [];
        size = base;
      }
      groups.push([entry]);
      continue;
    }
    if (group.length && size + bytes > chunkBytes) {
      groups.push(group);
      group = [];
      size = base;
    }
    group.push(entry);
    size += bytes;
  }
  if (group.length) groups.push(group);
  if (!groups.length) groups.push([]);
  // Estimates ignore per-chunk punctuation, so prove every final chunk before writing.
  for (let index = 0; index < groups.length; index++) {
    while (groups[index]!.length > 1 && groupBytes(groups[index]!, index + 1, groups.length) > chunkBytes) {
      groups[index + 1] ??= [];
      groups[index + 1]!.unshift(groups[index]!.pop()!);
    }
    if (groups[index]!.length === 1 && allowOversizedEntry) continue;
    if (groupBytes(groups[index]!, index + 1, groups.length) > chunkBytes)
      throw new Error(`Could not split ${label.toLowerCase()} below ${chunkBytes} bytes`);
  }
  return groups;
}

/** Plan a record-map index: one file below the limit, otherwise chunks plus a pointer. */
export function planChunkedRecord(
  relpath: string,
  input: { header: Record<string, unknown>; field: string; entries: Array<[string, unknown]> },
  options: { chunkBytes?: number; label?: string } = {},
): ChunkFile[] {
  const limit = options.chunkBytes ?? CHUNK_BYTES;
  const single = { ...input.header, [input.field]: Object.fromEntries(input.entries) };
  if (byteSize(single) <= limit) return [{ path: relpath, payload: single }];
  const groups = splitRecordEntries(input.header, input.field, input.entries, limit, options.label);
  const chunks = groups.map((_, index) => chunkRelPath(relpath, index + 1));
  return [
    ...groups.map((group, index) => ({
      path: chunks[index]!,
      payload: {
        ...input.header,
        part: index + 1,
        parts: groups.length,
        [input.field]: Object.fromEntries(group),
      },
    })),
    { path: relpath, payload: { ...input.header, parts: groups.length, chunks } },
  ];
}

/** Plan an array index: one file below the limit, otherwise chunks plus a pointer. */
export function planChunkedArray(
  relpath: string,
  items: readonly unknown[],
  options: { chunkBytes?: number; indent?: number | null } = {},
): ChunkFile[] {
  const limit = options.chunkBytes ?? CHUNK_BYTES;
  if (byteSize(items, options.indent ?? 2) <= limit) return [{ path: relpath, payload: items }];
  const payload = (group: readonly unknown[], part: number, parts: number): Record<string, unknown> => ({
    part,
    parts,
    items: group,
  });
  const groupBytes = (group: readonly unknown[], part: number, parts: number): number =>
    byteSize(payload(group, part, parts));
  const base = groupBytes([], 1, 1) + 8;
  const groups: unknown[][] = [];
  let group: unknown[] = [];
  let size = base;
  for (const item of items) {
    if (groupBytes([item], 1, 1) > limit) throw new Error(`Chunked index ${relpath} item exceeds ${limit} bytes`);
    const bytes = groupBytes([item], 1, 1) - groupBytes([], 1, 1);
    if (group.length && size + bytes > limit) {
      groups.push(group);
      group = [];
      size = base;
    }
    group.push(item);
    size += bytes;
  }
  if (group.length) groups.push(group);
  if (!groups.length) groups.push([]);
  for (let index = 0; index < groups.length; index++) {
    while (groups[index]!.length > 1 && groupBytes(groups[index]!, index + 1, groups.length) > limit) {
      groups[index + 1] ??= [];
      groups[index + 1]!.unshift(groups[index]!.pop()!);
    }
    if (groupBytes(groups[index]!, index + 1, groups.length) > limit)
      throw new Error(`Could not split chunked index ${relpath} below ${limit} bytes`);
  }
  const chunks = groups.map((_, index) => chunkRelPath(relpath, index + 1));
  return [
    ...groups.map((entries, index) => ({
      path: chunks[index]!,
      payload: payload(entries, index + 1, groups.length),
    })),
    { path: relpath, payload: { parts: groups.length, chunks, items: items.length } },
  ];
}

/** Write planned files and remove chunks left behind by a previous, larger split. */
export async function writeChunkedFiles(root: string, relpath: string, files: ChunkFile[]): Promise<void> {
  const directory = path.dirname(path.join(root, relpath));
  await mkdir(directory, { recursive: true });
  const written = new Set(files.map((file) => path.resolve(root, file.path)));
  for (const file of files) await writeFile(path.join(root, file.path), stringifyJson(file.payload, 2), "utf8");
  const stem = path.posix.basename(relpath).replace(/\.json$/, "");
  const chunkName = new RegExp(`^${escapeRegExp(stem)}\\.(\\d{3})\\.json$`);
  for (const name of await readdir(directory)) {
    const candidate = path.resolve(directory, name);
    if (chunkName.test(name) && !written.has(candidate)) await rm(candidate);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8")) as unknown;
}

async function readChunks(root: string, relpath: string, pointer: Pointer): Promise<Record<string, unknown>[]> {
  const chunks: Record<string, unknown>[] = [];
  for (const [index, name] of pointer.chunks.entries()) {
    const expected = chunkRelPath(relpath, index + 1);
    // Older pointers stored the chunk name without its directory; both forms name the same file.
    const bare = path.posix.basename(expected);
    if (name !== expected && name !== bare) throw new Error(`Unexpected chunk name ${name}; expected ${expected}`);
    const chunk = await readJson(
      path.join(root, name === bare ? path.posix.join(path.posix.dirname(relpath), name) : name),
    );
    if (typeof chunk !== "object" || chunk === null || Array.isArray(chunk))
      throw new Error(`Chunk ${name} is not an object`);
    const record = chunk as Record<string, unknown>;
    if (record.part !== index + 1 || record.parts !== pointer.parts)
      throw new Error(`Unexpected part numbers in ${name}`);
    chunks.push(record);
  }
  return chunks;
}

/** Read a record-map index, merging numbered chunks when the canonical path is a pointer. */
export async function readChunkedRecord(
  root: string,
  relpath: string,
  field: string,
): Promise<Record<string, unknown>> {
  const value = await readJson(path.join(root, relpath));
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new Error(`Expected a JSON object: ${relpath}`);
  const record = value as Record<string, unknown>;
  if (!isPointer(record)) return record;
  const headers = Object.keys(record).filter((key) => key !== "parts" && key !== "chunks" && key !== field);
  const merged: Record<string, unknown> = {};
  for (const chunk of await readChunks(root, relpath, record)) {
    for (const key of headers)
      if (JSON.stringify(chunk[key]) !== JSON.stringify(record[key]))
        throw new Error(`Chunk for ${relpath} disagrees on ${key}`);
    const entries = chunk[field];
    if (typeof entries !== "object" || entries === null || Array.isArray(entries))
      throw new Error(`Chunk for ${relpath} has no ${field} map`);
    for (const [key, entry] of Object.entries(entries as Record<string, unknown>)) {
      if (Object.hasOwn(merged, key)) throw new Error(`Duplicate ${field} entry ${key} in ${relpath}`);
      merged[key] = entry;
    }
  }
  const output: Record<string, unknown> = {};
  for (const key of headers) output[key] = record[key];
  output[field] = merged;
  return output;
}

/** Read an array index once, merging numbered chunks when the canonical path is a pointer. */
async function readChunkedArrayOnce(root: string, relpath: string): Promise<unknown[]> {
  const value = await readJson(path.join(root, relpath));
  if (Array.isArray(value)) return value;
  if (!isPointer(value)) throw new Error(`Expected a row array: ${relpath}`);
  const expected = (value as { items?: unknown }).items;
  if (typeof expected !== "number" || !Number.isInteger(expected) || expected < 0)
    throw new Error(`Pointer for ${relpath} has no item count`);
  const merged: unknown[] = [];
  for (const chunk of await readChunks(root, relpath, value)) {
    const items = chunk.items;
    if (!Array.isArray(items)) throw new Error(`Chunk for ${relpath} has no items array`);
    merged.push(...items);
  }
  if (merged.length !== expected)
    throw new Error(`Item count mismatch for ${relpath}: ${merged.length} != ${expected}`);
  return merged;
}

/**
 * Read an array index, merging numbered chunks when the canonical path is a pointer. A parallel run
 * replaces the chunks first and the pointer last, so one read can see a new chunk beside the old
 * item count; the read is repeated, and a mismatch that stays is still an error.
 */
export async function readChunkedArray(
  root: string,
  relpath: string,
  options: { attempts?: number; waitMs?: number } = {},
): Promise<unknown[]> {
  const attempts = Math.max(1, options.attempts ?? 4);
  const waitMs = options.waitMs ?? 50;
  for (let attempt = 1; ; attempt++) {
    try {
      return await readChunkedArrayOnce(root, relpath);
    } catch (error) {
      const raced = /^Item count mismatch|^Unexpected part numbers/.test(String((error as Error).message));
      if (attempt >= attempts || !raced) throw error;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}
