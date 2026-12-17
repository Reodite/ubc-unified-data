import { mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  planChunkedArray,
  planChunkedRecord,
  readChunkedArray,
  readChunkedRecord,
  splitRecordEntries,
  writeChunkedFiles,
} from "./chunked-json.ts";

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "chunked-json-"));
  directories.push(root);
  return root;
}

function recordEntries(count: number, padding: number): Array<[string, unknown]> {
  return Array.from({ length: count }, (_, index) => [
    `group-${index}`,
    { title: `Group ${index}`, description: "x".repeat(padding) },
  ]);
}

describe("chunked JSON indexes", () => {
  it("keeps a small record payload at its canonical path", async () => {
    const root = await temporaryRoot();
    const entries = recordEntries(3, 10);
    await writeChunkedFiles(
      root,
      "manifest.json",
      planChunkedRecord("manifest.json", { header: { name: "UBC open data" }, field: "groups", entries }),
    );
    expect(await readdir(root)).toEqual(["manifest.json"]);
    expect(await readChunkedRecord(root, "manifest.json", "groups")).toEqual({
      name: "UBC open data",
      groups: Object.fromEntries(entries),
    });
  });

  it("splits a large record payload into numbered chunks, merges them and removes stale chunks", async () => {
    const root = await temporaryRoot();
    const entries = recordEntries(12, 400);
    const files = planChunkedRecord(
      "manifest.json",
      { header: { name: "UBC open data" }, field: "groups", entries },
      { chunkBytes: 1200, label: "Manifest" },
    );
    expect(files.length).toBeGreaterThan(2);
    await writeChunkedFiles(root, "manifest.json", files);
    const names = (await readdir(root)).sort();
    expect(names).toContain("manifest.001.json");
    expect(names).toContain("manifest.json");
    for (const name of names.filter((entry) => entry !== "manifest.json"))
      expect((await stat(path.join(root, name))).size).toBeLessThanOrEqual(1200);
    const merged = await readChunkedRecord(root, "manifest.json", "groups");
    expect(merged.name).toBe("UBC open data");
    expect(Object.keys(merged.groups as Record<string, unknown>)).toHaveLength(entries.length);

    await writeChunkedFiles(
      root,
      "manifest.json",
      planChunkedRecord("manifest.json", {
        header: { name: "UBC open data" },
        field: "groups",
        entries: recordEntries(1, 10),
      }),
    );
    expect(await readdir(root)).toEqual(["manifest.json"]);
  });

  it("splits and merges array indexes in order", async () => {
    const root = await temporaryRoot();
    const items = Array.from({ length: 30 }, (_, index) => ({
      url: `https://example.ubc.ca/${index}`,
      reason: "x".repeat(50),
    }));
    const relpath = "documents/example.ubc.ca/_inventory.json";
    const files = planChunkedArray(relpath, items, { chunkBytes: 900 });
    expect(files.length).toBeGreaterThan(2);
    await writeChunkedFiles(root, relpath, files);
    const folder = path.join(root, "documents/example.ubc.ca");
    for (const name of (await readdir(folder)).filter((entry) => entry !== "_inventory.json"))
      expect((await stat(path.join(folder, name))).size).toBeLessThanOrEqual(900);
    expect(await readChunkedArray(root, relpath)).toEqual(items);

    await writeChunkedFiles(root, relpath, planChunkedArray(relpath, items.slice(0, 2)));
    expect((await readdir(folder)).sort()).toEqual(["_inventory.json"]);
    expect(await readChunkedArray(root, relpath)).toEqual(items.slice(0, 2));
  });

  it("reads a pointer whose chunk names omit the directory", async () => {
    const root = await temporaryRoot();
    const items = Array.from({ length: 30 }, (_, index) => ({
      url: `https://example.ubc.ca/${index}`,
      reason: "x".repeat(50),
    }));
    const relpath = "documents/example.ubc.ca/_inventory.json";
    const files = planChunkedArray(relpath, items, { chunkBytes: 900 });
    await writeChunkedFiles(root, relpath, files);
    const pointerPath = path.join(root, relpath);
    const pointer = JSON.parse(await readFile(pointerPath, "utf8")) as { chunks: string[] };
    pointer.chunks = pointer.chunks.map((name) => path.posix.basename(name));
    await writeFile(pointerPath, JSON.stringify(pointer), "utf8");
    expect(await readChunkedArray(root, relpath)).toEqual(items);
  });

  it("reads through a mismatch that a parallel rewrite repairs", async () => {
    const root = await temporaryRoot();
    const items = Array.from({ length: 6 }, (_, index) => ({ url: `https://example.ubc.ca/${index}` }));
    const relpath = "documents/example.ubc.ca/_inventory.json";
    await writeChunkedFiles(root, relpath, planChunkedArray(relpath, items.slice(0, 4), { chunkBytes: 120 }));
    const pointerPath = path.join(root, relpath);
    const pointer = JSON.parse(await readFile(pointerPath, "utf8")) as { items: number };
    // The new pointer lands before its chunks, as a run that writes chunks first would show it.
    pointer.items = items.length;
    await writeFile(pointerPath, JSON.stringify(pointer), "utf8");
    const repair = setTimeout(() => {
      void writeChunkedFiles(root, relpath, planChunkedArray(relpath, items, { chunkBytes: 120 }));
    }, 30);
    try {
      expect(await readChunkedArray(root, relpath, { attempts: 20, waitMs: 25 })).toEqual(items);
    } finally {
      clearTimeout(repair);
    }
  });

  it("still reports a mismatch that no rewrite repairs", async () => {
    const root = await temporaryRoot();
    const items = Array.from({ length: 6 }, (_, index) => ({ url: `https://example.ubc.ca/${index}` }));
    const relpath = "documents/example.ubc.ca/_inventory.json";
    await writeChunkedFiles(root, relpath, planChunkedArray(relpath, items.slice(0, 4), { chunkBytes: 160 }));
    const pointerPath = path.join(root, relpath);
    const pointer = JSON.parse(await readFile(pointerPath, "utf8")) as { items: number };
    pointer.items = items.length;
    await writeFile(pointerPath, JSON.stringify(pointer), "utf8");
    await expect(readChunkedArray(root, relpath, { attempts: 2, waitMs: 5 })).rejects.toThrow(/Item count mismatch/);
  });

  it("writes an oversized record alone when the caller allows it", () => {
    const entries: Array<[string, unknown]> = [
      ["small", { ok: true }],
      ["huge", { text: "x".repeat(5000) }],
    ];
    const groups = splitRecordEntries({ header: true }, "items", entries, 1000, "Manifest", true);
    expect(groups.flat().map(([key]) => key)).toEqual(["small", "huge"]);
    expect(groups.some((group) => group.length === 1 && group[0]![0] === "huge")).toBe(true);
    expect(() => splitRecordEntries({ header: true }, "items", entries, 1000)).toThrow(/exceeds 1000 bytes/);
  });

  it("rejects an entry that cannot fit a chunk", () => {
    const entries: Array<[string, unknown]> = [["huge", { text: "x".repeat(5000) }]];
    expect(() =>
      planChunkedRecord("manifest.json", { header: {}, field: "groups", entries }, { chunkBytes: 1000 }),
    ).toThrow(/exceeds 1000 bytes/);
  });
});
