import { execFile } from "node:child_process";
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import {
  MANIFEST_CHUNK_BYTES,
  readProseManifest,
  readProseSummaries,
  recordSkippedSource,
  writeProseCategory,
  writeProseIndex,
  type ProseCategorySummary,
} from "./output.ts";

const execute = promisify(execFile);
const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "prose-output-"));
  directories.push(root);
  return root;
}

async function exportWithUmask(root: string, mask: number): Promise<string[]> {
  // A child process isolates the process-wide umask from other tests and test pools.
  const program = `
    import { makeArticle } from ${JSON.stringify(new URL("./model.ts", import.meta.url).href)};
    import { writeProseCategory, writeProseIndex } from ${JSON.stringify(new URL("./output.ts", import.meta.url).href)};
    process.umask(Number(process.argv[1]));
    const root = process.argv[2];
    const source = {
      key: "example", title: "Example guidance", host: "example.ubc.ca",
      campus: "vancouver", strategy: "sitemap", scope: () => null,
    };
    const article = makeArticle(source, {
      url: "https://example.ubc.ca/guide", title: "Registration guide",
      html: "<p>Confirm enrolment after submitting.</p>", upstreamId: 1,
      retrievedAt: "2026-09-11T00:00:00Z",
    });
    if (!article) throw new Error("Fixture article is empty");
    const summary = await writeProseCategory(source, {
      source: source.key, articles: [article], discoveryErrors: [], discoveryNotes: [],
      inventory: [{
        url: article.source_url, discovered_by: ["https://example.ubc.ca/sitemap.xml"],
        source_modified_at: null, status: "collected", article_id: article.id, reason: null,
      }],
    }, root);
    await writeProseIndex([source], new Map([[source.key, summary]]), root);
    console.log(JSON.stringify([
      ...summary.datasets.map((dataset) => dataset.path), "prose/_catalog.json", "prose/_manifest.001.json",
    ]));
  `;
  const { stdout } = await execute(
    process.execPath,
    ["--import", "tsx", "--input-type=module", "--eval", program, String(mask), root],
    { timeout: 10_000 },
  );
  return JSON.parse(stdout) as string[];
}

async function mode(file: string): Promise<number> {
  return (await stat(file)).mode & 0o777;
}

describe.skipIf(process.platform === "win32")("prose export filesystem permissions", () => {
  it.each([
    { mask: 0o022, label: "022" },
    { mask: 0o027, label: "027" },
  ])(
    "uses umask $label for new export directories and files",
    async ({ mask }) => {
      const root = await temporaryRoot();
      const files = await exportWithUmask(root, mask);
      for (const directory of ["prose", "prose/example", "prose/example/markdown"]) {
        expect(await mode(path.join(root, directory))).toBe(0o777 & ~mask);
      }
      expect(files).toContain("prose/example/articles.json");
      expect(files).not.toContain("prose/example/articles.csv");
      expect(files.some((file) => file.endsWith(".md"))).toBe(true);
      for (const file of files) expect(await mode(path.join(root, file))).toBe(0o666 & ~mask);
    },
    15_000,
  );

  it("preserves an existing export directory's mode", async () => {
    const root = await temporaryRoot();
    const directory = path.join(root, "prose");
    await mkdir(directory);
    await chmod(directory, 0o750);
    await exportWithUmask(root, 0o022);
    expect(await mode(directory)).toBe(0o750);
  }, 15_000);
});

describe("prose manifest chunks", () => {
  it("splits a large manifest into numbered chunks, merges it, and removes stale chunks", async () => {
    const root = await temporaryRoot();
    const sources = Array.from({ length: 20 }, (_, index) => ({
      key: `source-${String(index).padStart(2, "0")}`,
      title: `Source ${index}`,
      host: `source-${index}.ubc.ca`,
      campus: "vancouver" as const,
      strategy: "sitemap" as const,
      scope: () => null,
    }));
    const summaries = new Map<string, ProseCategorySummary>(
      sources.map((source) => [
        source.key,
        {
          title: source.title,
          status: "complete" as const,
          mode: source.strategy,
          folder: `prose/${source.key}`,
          articles: 0,
          inventory_urls: 0,
          dispositions: {
            collected: 0,
            excluded: 0,
            unavailable: 0,
            failed: 0,
            duplicate: 0,
            no_prose: 0,
            deferred: 0,
          },
          discovery_errors: [],
          updated_at: "2026-01-01T00:00:00Z",
          datasets: [],
          padding: "x".repeat(600_000),
        },
      ]),
    );
    await writeProseIndex(sources, summaries, root);
    const folder = path.join(root, "prose");
    const chunks = (await readdir(folder)).filter((name) => /^_manifest\.\d{3}\.json$/.test(name)).sort();
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks).not.toContain("_manifest.json");
    for (const chunk of chunks)
      expect((await stat(path.join(folder, chunk))).size).toBeLessThanOrEqual(MANIFEST_CHUNK_BYTES);
    expect(Object.keys((await readProseManifest(root)).subcategories)).toHaveLength(sources.length);

    await writeProseIndex([sources[0]!], new Map(), root);
    expect((await readdir(folder)).filter((name) => /^_manifest\.\d{3}\.json$/.test(name))).toEqual([
      "_manifest.001.json",
    ]);
  }, 15_000);

  it("reads a manifest whose chunk a parallel run removed", async () => {
    const root = await temporaryRoot();
    const folder = path.join(root, "prose");
    await mkdir(folder, { recursive: true });
    const header = {
      category: "prose",
      generated_at: "2026-01-01T00:00:00Z",
      format: "markdown",
      campus_scope: "x",
    };
    const chunk = (part: number, subcategories: Record<string, unknown>) =>
      JSON.stringify({ ...header, part, parts: 2, subcategories });
    await writeFile(path.join(folder, "_manifest.001.json"), chunk(1, { a: { articles: 1 } }));
    // The second chunk is still missing while a parallel run writes the new manifest.
    const repair = setTimeout(() => {
      void writeFile(path.join(folder, "_manifest.002.json"), chunk(2, { b: { articles: 2 } }));
    }, 30);
    try {
      const manifest = await readProseManifest(root, { attempts: 20, waitMs: 25 });
      expect(Object.keys(manifest.subcategories)).toEqual(["a", "b"]);
    } finally {
      clearTimeout(repair);
    }
  });

  it("rebuilds the index from the coverage written by completed sources", async () => {
    const root = await temporaryRoot();
    const folder = path.join(root, "prose", "example");
    await mkdir(folder, { recursive: true });
    await writeFile(
      path.join(folder, "_coverage.json"),
      JSON.stringify({
        source: "example",
        status: "complete",
        mode: "auto",
        articles: 3,
        inventory_urls: 4,
        dispositions: { collected: 3, excluded: 0, unavailable: 1, failed: 0, duplicate: 0, no_prose: 0, deferred: 0 },
        discovery_errors: [],
        discovery_notes: [],
      }),
    );
    const source = {
      key: "example",
      title: "Example guidance",
      host: "example.ubc.ca",
      campus: "vancouver" as const,
      strategy: "auto" as const,
      scope: () => null,
    };
    const summaries = await readProseSummaries([source], root);
    expect(summaries.get("example")).toMatchObject({
      status: "complete",
      mode: "auto",
      articles: 3,
      inventory_urls: 4,
      dispositions: { collected: 3, unavailable: 1 },
    });
    await writeProseIndex([source], summaries, root);
    const manifest = await readProseManifest(root);
    expect(manifest.subcategories.example).toMatchObject({ status: "complete", articles: 3 });
  });

  it("keeps a collected site name in coverage, the manifest and the name map", async () => {
    const root = await temporaryRoot();
    const source = {
      key: "example",
      title: "Public example prose",
      host: "example.ubc.ca",
      campus: "vancouver" as const,
      strategy: "sitemap" as const,
      scope: () => null,
    };
    const summary = await writeProseCategory(
      source,
      {
        source: source.key,
        site_name: "Department of Examples",
        articles: [],
        inventory: [],
        discoveryErrors: [],
        discoveryNotes: [],
      },
      root,
    );
    await writeProseIndex([source], new Map([[source.key, summary]]), root);
    const coverage = JSON.parse(
      await readFile(path.join(root, "prose", source.key, "_coverage.json"), "utf8"),
    ) as Record<string, unknown>;
    expect(coverage.site_name).toBe("Department of Examples");
    expect((await readProseManifest(root)).subcategories.example).toMatchObject({
      title: "Department of Examples",
    });
    const catalog = JSON.parse(await readFile(path.join(root, "prose", "_catalog.json"), "utf8")) as {
      tables: Array<{ subcategory: string; title: string }>;
    };
    expect(catalog.tables.find((table) => table.subcategory === "example")?.title).toBe("Department of Examples");
    const names = JSON.parse(await readFile(path.join(root, "prose", "_site-names.json"), "utf8")) as {
      hosts: Record<string, string>;
    };
    expect(names.hosts).toEqual({ example: "Department of Examples" });

    const rebuilt = await readProseSummaries([source], root);
    expect(rebuilt.get("example")?.site_name).toBe("Department of Examples");
    expect(rebuilt.get("example")?.title).toBe("Department of Examples");
  });

  it("keeps the declared title when the homepage named no site", async () => {
    const root = await temporaryRoot();
    const source = {
      key: "example",
      title: "Example guidance",
      host: "example.ubc.ca",
      campus: "vancouver" as const,
      strategy: "sitemap" as const,
      scope: () => null,
    };
    const summary = await writeProseCategory(
      source,
      {
        source: source.key,
        site_name: null,
        articles: [],
        inventory: [],
        discoveryErrors: [],
        discoveryNotes: [],
      },
      root,
    );
    await writeProseIndex([source], new Map([[source.key, summary]]), root);
    const names = JSON.parse(await readFile(path.join(root, "prose", "_site-names.json"), "utf8")) as {
      hosts: Record<string, string>;
    };
    expect(names.hosts).toEqual({});
    expect((await readProseManifest(root)).subcategories.example).toMatchObject({ title: "Example guidance" });
  });

  it("replaces a coverage file by rename and leaves no temporary file behind", async () => {
    const root = await temporaryRoot();
    const source = {
      key: "example",
      title: "Example guidance",
      host: "example.ubc.ca",
      campus: "vancouver",
      strategy: "sitemap",
      scope: () => null,
    };
    await recordSkippedSource(source as never, "TLS handshake failed", root);
    const folder = path.join(root, "prose", source.key);
    expect((await readdir(folder)).filter((name) => name.endsWith(".tmp"))).toEqual([]);
    const coverage = JSON.parse(await readFile(path.join(folder, "_coverage.json"), "utf8"));
    expect(coverage.discovery_notes).toContain(
      "Host tier keeps this source out of the combined crawl: TLS handshake failed",
    );
  });
});
