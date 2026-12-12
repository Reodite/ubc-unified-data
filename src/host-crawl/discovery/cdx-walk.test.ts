import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CDX_CURSOR_FILE, parseCdxCursor, readCdxCursor, walkCdx } from "./cdx-walk.ts";

const temporary: string[] = [];

afterEach(async () => {
  await Promise.all(temporary.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

/** A resume key in the shape the CDX server returns. */
function resumeKey(urlkey: string): string {
  return deflateSync(Buffer.from(`${urlkey} 20261210120000`)).toString("base64url");
}

async function cursorFile(rowsWalked: number, urlkey: string): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "cdx-walk-"));
  temporary.push(dir);
  const file = path.join(dir, "cdx-cursor.json");
  await writeFile(
    file,
    `${JSON.stringify(
      {
        channel: "wayback-cdx-domain-index",
        query:
          "url=ubc.ca&matchType=domain&output=json&fl=original&collapse=urlkey&filter=statuscode:200&limit=60000&showResumeKey=true",
        resume_key: resumeKey(urlkey),
        last_urlkey: urlkey,
        last_url: "https://fixture.ubc.ca/",
        rows_walked: rowsWalked,
        updated_at: "2026-12-10T00:00:00Z",
      },
      null,
      2,
    )}\n`,
  );
  return file;
}

describe("CDX walk state", () => {
  it("reports the recorded index end from the repository cursor without reading a row", async () => {
    const state = await readCdxCursor(CDX_CURSOR_FILE);
    expect(state.index_end?.exhausted).toBe(true);
    const fetchWindow = vi.fn(async () => {
      throw new Error("an exhausted cursor must not request a window");
    });

    const result = await walkCdx({ file: CDX_CURSOR_FILE, fetchWindow });

    expect(fetchWindow).not.toHaveBeenCalled();
    expect(result.status).toBe("exhausted");
    expect(result.rowsRead).toBe(0);
    expect(result.windows).toBe(0);
    expect(result.rowsWalked).toBe(state.rows_walked);
    expect(result.indexEnd).toEqual(state.index_end);
    expect(result.finalUrl).toBe(state.index_end?.final_url);
    expect((state.index_end?.final_rows_walked ?? 0) - state.rows_walked).toBe(state.index_end?.final_window_rows);
  });

  it("advances a stored key, then records the end when a window returns no key", async () => {
    const file = await cursorFile(100, "ca,ubc,alpha)/one");
    const second = "ca,ubc,beta)/two";

    const advanced = await walkCdx({
      file,
      maxWindows: 1,
      fetchWindow: async () => ({
        rows: ["https://alpha.ubc.ca/one", "https://beta.ubc.ca/two"],
        resumeKey: resumeKey(second),
      }),
    });

    expect(advanced.status).toBe("stopped");
    expect(advanced.rowsRead).toBe(2);
    expect(advanced.windows).toBe(1);
    expect(advanced.hosts).toEqual(["alpha.ubc.ca", "beta.ubc.ca"]);
    const stored = parseCdxCursor(JSON.parse(await readFile(file, "utf8")));
    expect(stored.rows_walked).toBe(102);
    expect(stored.resume_key).toBe(resumeKey(second));
    expect(stored.last_urlkey).toBe(second);
    expect(stored.index_end).toBeUndefined();

    const finished = await walkCdx({
      file,
      fetchWindow: async () => ({ rows: ["https://gamma.ubc.ca/three"], resumeKey: null }),
    });

    expect(finished.status).toBe("exhausted");
    expect(finished.rowsWalked).toBe(103);
    expect(finished.indexEnd?.final_rows_walked).toBe(103);
    expect(finished.indexEnd?.final_window_rows).toBe(1);
    expect(finished.indexEnd?.final_url).toBe("https://gamma.ubc.ca/three");
    // The last window carries no key, so no urlkey is recorded for it.
    expect(finished.indexEnd?.final_urlkey).toBeUndefined();
    const end = parseCdxCursor(JSON.parse(await readFile(file, "utf8")));
    expect(end.index_end?.exhausted).toBe(true);
    expect(end.resume_key).toBe(resumeKey(second));
    expect(end.last_url).toBe("https://gamma.ubc.ca/three");
  });

  it("reads a recorded end as a resume result, not a new request", async () => {
    const file = await cursorFile(42, "ca,ubc,alpha)/one");
    const state = JSON.parse(await readFile(file, "utf8")) as Record<string, unknown>;
    state.index_end = {
      exhausted: true,
      final_rows_walked: 47,
      final_window_rows: 5,
      final_url: "https://alpha.ubc.ca/five",
      verified_at: "2026-12-10T00:00:00Z",
    };
    await writeFile(file, `${JSON.stringify(state, null, 2)}\n`);
    const fetchWindow = vi.fn(async () => {
      throw new Error("an exhausted cursor must not request a window");
    });

    const result = await walkCdx({ file, fetchWindow });

    expect(fetchWindow).not.toHaveBeenCalled();
    expect(result.rowsRead).toBe(0);
    expect(result.storedRowsWalked).toBe(42);
    expect(result.indexEnd?.final_rows_walked).toBe(47);
    expect(result.indexEnd?.final_window_rows).toBe(5);
  });

  it("rejects a cursor without a resume key or with a malformed end", () => {
    expect(() => parseCdxCursor({ rows_walked: 1 })).toThrow(/missing channel/);
    expect(() =>
      parseCdxCursor({
        channel: "wayback-cdx-domain-index",
        query: "q",
        resume_key: "k",
        last_urlkey: "ca,ubc)/",
        last_url: "https://ubc.ca/",
        rows_walked: 1,
        updated_at: "2026-12-10T00:00:00Z",
        index_end: { exhausted: false },
      }),
    ).toThrow(/exhausted: true/);
  });
});
