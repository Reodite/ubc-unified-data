import { execFile } from "node:child_process";
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { checkDocuments } from "./check.ts";
import { writeDocumentsIndex } from "./documents-index.ts";
import { documentId, markdownId, type CollectionResult, type HostSource } from "./model.ts";
import { readHostIndex, writeHost } from "./write.ts";

const execute = promisify(execFile);
const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "documents-output-"));
  directories.push(root);
  return root;
}

const source: HostSource = {
  title: "Example guidance",
  host: "example.ubc.ca",
  campus: "vancouver",
  strategy: "sitemap",
  scope: () => null,
};

async function exportWithUmask(root: string, mask: number): Promise<string[]> {
  // A child process isolates the process-wide umask from other tests and test pools.
  const program = `
    import { makeArticle } from ${JSON.stringify(new URL("./model.ts", import.meta.url).href)};
    import { writeHost } from ${JSON.stringify(new URL("./write.ts", import.meta.url).href)};
    process.umask(Number(process.argv[1]));
    const root = process.argv[2];
    const source = {
      title: "Example guidance", host: "example.ubc.ca",
      campus: "vancouver", strategy: "sitemap", scope: () => null,
    };
    const article = makeArticle(source, {
      url: "https://example.ubc.ca/guide", title: "Registration guide",
      html: "<p>Confirm enrolment after submitting.</p>",
      retrievedAt: "2026-09-11T00:00:00Z",
    });
    if (!article) throw new Error("Fixture article is empty");
    const summary = await writeHost(source, {
      source: source.host, articles: [article], discoveryErrors: [], discoveryNotes: [],
      inventory: [{
        url: article.source_url, discovered_by: ["https://example.ubc.ca/sitemap.xml"],
        source_modified_at: null, status: "collected", article_id: article.id, reason: null,
      }],
    }, root);
    console.log(JSON.stringify(summary.datasets.map((dataset) => dataset.path)));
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

describe.skipIf(process.platform === "win32")("document export filesystem permissions", () => {
  it.each([
    { mask: 0o022, label: "022" },
    { mask: 0o027, label: "027" },
  ])(
    "uses umask $label for new host directories and files",
    async ({ mask }) => {
      const root = await temporaryRoot();
      const files = await exportWithUmask(root, mask);
      for (const directory of ["documents", "documents/example.ubc.ca", "documents/example.ubc.ca/markdown"])
        expect(await mode(path.join(root, directory))).toBe(0o777 & ~mask);
      expect(files).toContain("documents/example.ubc.ca/articles.json");
      expect(files).not.toContain("documents/example.ubc.ca/articles.csv");
      expect(files.some((file) => file.endsWith(".md"))).toBe(true);
      for (const file of files) expect(await mode(path.join(root, file))).toBe(0o666 & ~mask);
    },
    15_000,
  );

  it("preserves an existing host directory's mode", async () => {
    const root = await temporaryRoot();
    const directory = path.join(root, "documents", "example.ubc.ca");
    await mkdir(directory, { recursive: true });
    await chmod(directory, 0o750);
    await exportWithUmask(root, 0o022);
    expect(await mode(directory)).toBe(0o750);
  }, 15_000);
});

describe("host document export", () => {
  function result(host: string, article = makeFixture(host)): CollectionResult {
    return {
      source: host,
      site_name: "Department of Examples",
      articles: [article],
      discoveryErrors: [],
      discoveryNotes: [],
      inventory: [
        {
          url: article.source_url,
          discovered_by: [`https://${host}/sitemap.xml`],
          source_modified_at: null,
          status: "collected",
          article_id: article.id,
          reason: null,
        },
      ],
    };
  }

  function makeFixture(host = source.host) {
    const title = "Registration guide";
    const body = `# ${title}\n\nConfirm enrolment after submitting.\n`;
    const id = documentId(host, `https://${host}/guide`);
    return {
      id,
      host,
      source_url: `https://${host}/guide`,
      title,
      content_markdown: body,
      content_sha256: "hash",
      markdown_id: markdownId(id),
      campus: "vancouver" as const,
      source_modified_at: null,
      retrieved_at: "2026-09-11T00:00:00Z",
      source_records: [],
      links: [],
      warnings: [],
      alternate_urls: [],
    };
  }

  it("writes plain Markdown, unified rows and host indexes", async () => {
    const root = await temporaryRoot();
    const hostSource = { ...source };
    const article = makeFixture();
    const { contentHash } = await import("./model.ts");
    article.content_sha256 = contentHash(article.title, article.content_markdown);
    const summary = await writeHost(hostSource, result(hostSource.host, article), root);
    expect(summary.folder).toBe("documents/example.ubc.ca");
    const index = (await readHostIndex("example.ubc.ca", root)) as {
      articles: Array<Record<string, unknown>>;
      inventory: Array<Record<string, unknown>>;
      coverage: Record<string, unknown>;
    };
    expect(index.articles).toHaveLength(1);
    expect(index.articles[0]).toMatchObject({
      id: article.id,
      host: "example.ubc.ca",
      markdown_id: article.markdown_id,
      source_url: "https://example.ubc.ca/guide",
    });
    expect(index.articles[0]).not.toHaveProperty("content_markdown");
    expect(index.articles[0]).not.toHaveProperty("category");
    expect(index.articles[0]).not.toHaveProperty("audience");
    expect(index.coverage).toMatchObject({
      host: "example.ubc.ca",
      format: "markdown",
      articles: 1,
      inventory_urls: 1,
      site_name: "Department of Examples",
    });
    expect(index.coverage).not.toHaveProperty("source");
    expect(await readFile(path.join(root, "documents/example.ubc.ca/markdown", article.markdown_id), "utf8")).toContain(
      "Confirm enrolment",
    );
    expect(await readdir(path.join(root, "documents/example.ubc.ca"))).not.toContain("articles.csv");
    await writeDocumentsIndex(root);
    await expect(checkDocuments(root)).resolves.toMatchObject({ hosts: 1, documents: 1 });
  });

  it("removes stale Markdown bodies when a settled host is rewritten", async () => {
    const root = await temporaryRoot();
    const hostSource = { ...source };
    const article = makeFixture();
    const { contentHash } = await import("./model.ts");
    article.content_sha256 = contentHash(article.title, article.content_markdown);
    await writeHost(hostSource, result(hostSource.host, article), root);
    const stale = path.join(root, "documents/example.ubc.ca/markdown", "stale.md");
    await writeFile(stale, "old body\n");
    await writeHost(hostSource, result(hostSource.host, article), root);
    expect(await readdir(path.join(root, "documents/example.ubc.ca/markdown"))).toEqual([article.markdown_id]);
  });

  it("keeps the declared title when the homepage named no site", async () => {
    const root = await temporaryRoot();
    const hostSource = { ...source };
    const article = makeFixture();
    const { contentHash } = await import("./model.ts");
    article.content_sha256 = contentHash(article.title, article.content_markdown);
    const payload = { ...result(hostSource.host, article), site_name: null };
    const summary = await writeHost(hostSource, payload, root);
    expect(summary.title).toBe("Example guidance");
    expect(summary.site_name).toBeNull();
  });
});
