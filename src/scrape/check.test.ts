import { mkdtemp, readFile, rm, stat, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { planChunkedArray, writeChunkedFiles } from "../core/chunked-json.ts";
import { checkDocuments } from "./check.ts";
import { writeDocumentsIndex } from "./documents-index.ts";
import { contentHash, documentId, markdownId, type Article, type CollectionResult, type HostSource } from "./model.ts";
import { writeHost } from "./write.ts";

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "documents-check-"));
  directories.push(root);
  return root;
}

function hostSource(host = "example.ubc.ca"): HostSource {
  return { title: "Example guidance", host, campus: "vancouver", strategy: "sitemap", scope: () => null };
}

function makeArticle(host = "example.ubc.ca", url = `https://${host}/guide`): Article {
  const title = "Registration guide";
  const body = `# ${title}\n\nConfirm enrolment after submitting.\n`;
  const id = documentId(host, url);
  return {
    id,
    host,
    source_url: url,
    title,
    content_markdown: body,
    content_sha256: contentHash(title, body),
    markdown_id: markdownId(id),
    campus: "vancouver",
    source_modified_at: null,
    retrieved_at: "2026-09-11T00:00:00Z",
    source_records: [],
    links: [],
    warnings: [],
    alternate_urls: [],
  };
}

function resultFor(host: string, article: Article): CollectionResult {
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

async function validRoot(
  host = "example.ubc.ca",
  article = makeArticle(host),
): Promise<{ root: string; article: Article }> {
  const root = await temporaryRoot();
  await writeHost(hostSource(host), resultFor(host, article), root);
  await writeDocumentsIndex(root);
  return { root, article };
}

async function readJson<T>(root: string, relative: string): Promise<T> {
  return JSON.parse(await readFile(path.join(root, relative), "utf8")) as T;
}

async function writeJson(root: string, relative: string, value: unknown): Promise<void> {
  await writeFile(path.join(root, relative), JSON.stringify(value, null, 2), "utf8");
}

async function mutateArticles(root: string, host: string, mutate: (rows: Array<Record<string, unknown>>) => void) {
  const relative = `documents/${host}/articles.json`;
  const rows = await readJson<Array<Record<string, unknown>>>(root, relative);
  mutate(rows);
  await writeJson(root, relative, rows);
}

async function mutateInventory(root: string, host: string, mutate: (rows: Array<Record<string, unknown>>) => void) {
  const relative = `documents/${host}/_inventory.json`;
  const rows = await readJson<Array<Record<string, unknown>>>(root, relative);
  mutate(rows);
  await writeJson(root, relative, rows);
}

async function mutateCoverage(root: string, host: string, mutate: (coverage: Record<string, unknown>) => void) {
  const relative = `documents/${host}/_coverage.json`;
  const coverage = await readJson<Record<string, unknown>>(root, relative);
  mutate(coverage);
  await writeJson(root, relative, coverage);
}

async function mutateIndex(root: string, mutate: (index: Record<string, unknown>) => void) {
  const index = await readJson<Record<string, unknown>>(root, "documents-index.json");
  mutate(index);
  await writeJson(root, "documents-index.json", index);
}

async function expectFailure(root: string, message: string | RegExp): Promise<void> {
  await expect(checkDocuments(root)).rejects.toThrow(message);
}

describe("document checker", () => {
  it("accepts a valid host folder and root index", async () => {
    const { root } = await validRoot();
    await expect(checkDocuments(root)).resolves.toMatchObject({ hosts: 1, documents: 1 });
  });

  it("accepts a zero-article host without a markdown folder", async () => {
    const root = await temporaryRoot();
    await writeHost(
      hostSource(),
      {
        source: "example.ubc.ca",
        site_name: "Department of Examples",
        articles: [],
        discoveryErrors: [],
        discoveryNotes: [],
        inventory: [
          {
            url: "https://example.ubc.ca/empty",
            discovered_by: ["https://example.ubc.ca/sitemap.xml"],
            source_modified_at: null,
            status: "no_prose",
            article_id: null,
            reason: "No explanatory body.",
          },
        ],
      },
      root,
    );
    await expect(stat(path.join(root, "documents/example.ubc.ca/markdown"))).rejects.toMatchObject({
      code: "ENOENT",
    });
    await writeDocumentsIndex(root);
    await expect(checkDocuments(root)).resolves.toMatchObject({ hosts: 1, documents: 0 });
  });

  it("accepts chunked articles indexes", async () => {
    const root = await temporaryRoot();
    const first = makeArticle("example.ubc.ca");
    const second = makeArticle("example.ubc.ca", "https://example.ubc.ca/second");
    const result = resultFor("example.ubc.ca", first);
    result.articles.push(second);
    result.inventory.push({
      url: second.source_url,
      discovered_by: ["https://example.ubc.ca/sitemap.xml"],
      source_modified_at: null,
      status: "collected",
      article_id: second.id,
      reason: null,
    });
    await writeHost(hostSource(), result, root);
    await writeDocumentsIndex(root);
    const relative = "documents/example.ubc.ca/articles.json";
    const rows = await readJson<unknown[]>(root, relative);
    await writeChunkedFiles(root, relative, planChunkedArray(relative, rows, { chunkBytes: 1000 }));
    await writeDocumentsIndex(root);
    await expect(checkDocuments(root)).resolves.toMatchObject({ hosts: 1, documents: 2 });
  });

  it("checks only selected hosts", async () => {
    const root = await temporaryRoot();
    const first = makeArticle("example.ubc.ca");
    const second = makeArticle("other.ubc.ca");
    await writeHost(hostSource("example.ubc.ca"), resultFor("example.ubc.ca", first), root);
    await writeHost(hostSource("other.ubc.ca"), resultFor("other.ubc.ca", second), root);
    await writeDocumentsIndex(root);
    await mutateArticles(root, "other.ubc.ca", (rows) => {
      rows[0]!.title = "";
    });
    await expect(checkDocuments(root, ["example.ubc.ca"])).resolves.toMatchObject({ hosts: 1, documents: 1 });
  });

  it("rejects missing and duplicate document ids", async () => {
    const { root } = await validRoot();
    await mutateArticles(root, "example.ubc.ca", (rows) => {
      rows[0]!.id = "";
    });
    await expectFailure(root, "Missing/duplicate document id");
  });

  it("rejects article host, title, removed fields and id mismatches", async () => {
    const cases: Array<[string, (article: Record<string, unknown>) => void]> = [
      ["Article host mismatch", (article) => (article.host = "other.ubc.ca")],
      ["Empty article title", (article) => (article.title = "")],
      ["Removed or raw article field found", (article) => (article.category = "old")],
      ["Document id does not match host and URL", (article) => (article.id = "documents:example.ubc.ca:bad")],
    ];
    for (const [message, mutate] of cases) {
      const { root } = await validRoot();
      await mutateArticles(root, "example.ubc.ca", (rows) => mutate(rows[0]!));
      await expectFailure(root, message);
    }
  });

  it("rejects unsafe, missing, empty and unlisted Markdown", async () => {
    {
      const { root } = await validRoot();
      await mutateArticles(root, "example.ubc.ca", (rows) => {
        rows[0]!.markdown_id = "../escape.md";
      });
      await expectFailure(root, "Unsafe document Markdown name");
    }
    {
      const { root, article } = await validRoot();
      await unlink(path.join(root, "documents/example.ubc.ca/markdown", article.markdown_id));
      await expectFailure(root, "Missing standalone Markdown");
    }
    {
      const { root } = await validRoot();
      await rm(path.join(root, "documents/example.ubc.ca/markdown"), { recursive: true });
      await expectFailure(root, "Missing standalone Markdown");
    }
    {
      const { root, article } = await validRoot();
      await writeFile(path.join(root, "documents/example.ubc.ca/markdown", article.markdown_id), "", "utf8");
      await expectFailure(root, "Empty document Markdown");
    }
    {
      const { root } = await validRoot();
      await writeFile(path.join(root, "documents/example.ubc.ca/markdown/extra.md"), "extra\n", "utf8");
      await expectFailure(root, "Unlisted Markdown file");
    }
  });

  it("rejects article metadata mismatches", async () => {
    const cases: Array<[string, (article: Record<string, unknown>) => void]> = [
      [
        "Document link metadata mismatch",
        (article) => (article.links = [{ text: "x", url: "https://example.ubc.ca/x" }]),
      ],
      ["Document content hash mismatch", (article) => (article.content_sha256 = "bad")],
      ["Unexpected document campus", (article) => (article.campus = "other")],
      ["Invalid document retrieval time", (article) => (article.retrieved_at = "not-a-date")],
      ["Invalid document modification time", (article) => (article.source_modified_at = "not-a-date")],
      ["Missing article metadata arrays", (article) => (article.warnings = null)],
      ["Missing alternate URL list", (article) => (article.alternate_urls = "not-an-array")],
      ["Missing source record list", (article) => (article.source_records = null)],
    ];
    for (const [message, mutate] of cases) {
      const { root } = await validRoot();
      await mutateArticles(root, "example.ubc.ca", (rows) => mutate(rows[0]!));
      await expectFailure(root, message);
    }
  });

  it("rejects alternate URL form, uniqueness and collisions", async () => {
    const cases: Array<[string, (article: Record<string, unknown>) => void]> = [
      ["Invalid alternate URL", (article) => (article.alternate_urls = [1])],
      ["Invalid alternate URL", (article) => (article.alternate_urls = ["http://example.ubc.ca/old"])],
      ["Non-canonical alternate URL", (article) => (article.alternate_urls = ["https://example.ubc.ca/old#frag"])],
      ["Alternate URL repeats document URL", (article) => (article.alternate_urls = [article.source_url])],
      [
        "Duplicate alternate URL",
        (article) => (article.alternate_urls = ["https://example.ubc.ca/old", "https://example.ubc.ca/old"]),
      ],
    ];
    for (const [message, mutate] of cases) {
      const { root } = await validRoot();
      await mutateArticles(root, "example.ubc.ca", (rows) => mutate(rows[0]!));
      await expectFailure(root, message);
    }
  });

  it("rejects alternate URL collisions across hosts", async () => {
    {
      const root = await temporaryRoot();
      const first = makeArticle("example.ubc.ca");
      const second = makeArticle("other.ubc.ca");
      await writeHost(hostSource("example.ubc.ca"), resultFor("example.ubc.ca", first), root);
      await writeHost(hostSource("other.ubc.ca"), resultFor("other.ubc.ca", second), root);
      await writeDocumentsIndex(root);
      await mutateArticles(root, "example.ubc.ca", (rows) => {
        rows[0]!.alternate_urls = [second.source_url];
      });
      await expectFailure(root, "Alternate URL collides with document URL");
    }
    {
      const root = await temporaryRoot();
      const first = makeArticle("example.ubc.ca");
      const second = makeArticle("other.ubc.ca");
      await writeHost(hostSource("example.ubc.ca"), resultFor("example.ubc.ca", first), root);
      await writeHost(hostSource("other.ubc.ca"), resultFor("other.ubc.ca", second), root);
      await writeDocumentsIndex(root);
      await mutateArticles(root, "example.ubc.ca", (rows) => {
        rows[0]!.alternate_urls = ["https://example.ubc.ca/old"];
      });
      await mutateArticles(root, "other.ubc.ca", (rows) => {
        rows[0]!.alternate_urls = ["https://example.ubc.ca/old"];
      });
      await expectFailure(root, "Duplicate alternate URL across hosts");
    }
  });

  it("rejects unsafe and dangling source references", async () => {
    {
      const { root } = await validRoot();
      await mutateArticles(root, "example.ubc.ca", (rows) => {
        rows[0]!.source_records = [{ path: "../refs.json", id: null }];
      });
      await expectFailure(root, "Unsafe source reference");
    }
    {
      const { root } = await validRoot();
      await writeJson(root, "refs.json", [{ id: "known" }]);
      await mutateArticles(root, "example.ubc.ca", (rows) => {
        rows[0]!.source_records = [{ path: "refs.json", id: "missing" }];
      });
      await expectFailure(root, "Dangling source reference");
    }
  });

  it("rejects unexpected files and directories", async () => {
    {
      const { root } = await validRoot();
      await writeFile(path.join(root, "documents/example.ubc.ca/extra.txt"), "extra\n", "utf8");
      await expectFailure(root, "Unexpected file or directory in host folder");
    }
    {
      const { root } = await validRoot();
      await writeFile(path.join(root, "documents/example.ubc.ca/markdown/extra.txt"), "extra\n", "utf8");
      await expectFailure(root, "Unexpected file in markdown folder");
    }
  });

  it("rejects invalid inventory fields", async () => {
    const cases: Array<[string, (entry: Record<string, unknown>) => void]> = [
      ["Unknown inventory status", (entry) => (entry.status = "weird")],
      ["Missing inventory URL", (entry) => (entry.url = "")],
      ["Invalid discovery source", (entry) => (entry.discovered_by = [])],
      ["Invalid discovery source", (entry) => (entry.discovered_by = [1])],
      ["Invalid inventory modification time", (entry) => (entry.source_modified_at = "not-a-date")],
      ["Invalid inventory reason", (entry) => (entry.reason = 1)],
      ["Invalid inventory article id", (entry) => (entry.article_id = 1)],
      ["Invalid resolved URL", (entry) => (entry.resolved_url = 1)],
      ["Invalid HTTP status", (entry) => (entry.http_status = 999)],
      ["Missing inventory article", (entry) => (entry.article_id = null)],
      ["Dangling inventory article", (entry) => (entry.article_id = "documents:example.ubc.ca:missing")],
      [
        "Unexpected inventory article id",
        (entry) => Object.assign(entry, { status: "excluded", reason: "x", article_id: "x" }),
      ],
      [
        "Unexplained inventory exclusion/failure",
        (entry) => Object.assign(entry, { status: "excluded", reason: "", article_id: null }),
      ],
    ];
    for (const [message, mutate] of cases) {
      const { root } = await validRoot();
      await mutateInventory(root, "example.ubc.ca", (rows) => mutate(rows[0]!));
      await expectFailure(root, message);
    }
  });

  it("rejects duplicate inventory URLs", async () => {
    const { root } = await validRoot();
    await mutateInventory(root, "example.ubc.ca", (rows) => {
      rows.push({ ...rows[0]! });
    });
    await mutateCoverage(root, "example.ubc.ca", (coverage) => {
      coverage.inventory_urls = 2;
      (coverage.dispositions as Record<string, number>).collected = 2;
    });
    await expectFailure(root, "Duplicate inventory URL");
  });

  it("rejects dangling duplicate inventory references", async () => {
    const { root } = await validRoot();
    await mutateInventory(root, "example.ubc.ca", (rows) => {
      rows.push({
        url: "https://example.ubc.ca/duplicate",
        discovered_by: ["https://example.ubc.ca/sitemap.xml"],
        source_modified_at: null,
        status: "duplicate",
        reason: null,
        article_id: "documents:example.ubc.ca:missing",
      });
    });
    await mutateCoverage(root, "example.ubc.ca", (coverage) => {
      coverage.inventory_urls = 2;
      const dispositions = coverage.dispositions as Record<string, number>;
      dispositions.collected = 1;
      dispositions.duplicate = 1;
    });
    await expectFailure(root, "Dangling duplicate inventory article");
  });

  it("rejects failed URLs without a failure status", async () => {
    const { root } = await validRoot();
    await mutateInventory(root, "example.ubc.ca", (rows) => {
      rows.push({
        url: "https://example.ubc.ca/failed",
        discovered_by: ["https://example.ubc.ca/sitemap.xml"],
        source_modified_at: null,
        status: "failed",
        reason: "Conversion failed.",
        article_id: null,
      });
    });
    await mutateCoverage(root, "example.ubc.ca", (coverage) => {
      coverage.inventory_urls = 2;
      const dispositions = coverage.dispositions as Record<string, number>;
      dispositions.collected = 1;
      dispositions.failed = 1;
    });
    await expectFailure(root, "Failed URLs without a failure status");
  });

  it("rejects incomplete inventory accounting and disposition mismatches", async () => {
    {
      const { root } = await validRoot();
      await mutateInventory(root, "example.ubc.ca", (rows) => {
        Object.assign(rows[0]!, { status: "excluded", reason: "Out of scope.", article_id: null });
      });
      await expectFailure(root, "Incomplete article inventory accounting");
    }
    {
      const { root } = await validRoot();
      await mutateCoverage(root, "example.ubc.ca", (coverage) => {
        (coverage.dispositions as Record<string, number>).collected = 0;
      });
      await expectFailure(root, "Disposition count mismatch");
    }
  });

  it("rejects invalid coverage metadata and counts", async () => {
    const cases: Array<[string, (coverage: Record<string, unknown>) => void]> = [
      ["Coverage host mismatch", (coverage) => (coverage.host = "other.ubc.ca")],
      ["Unexpected document format", (coverage) => (coverage.format = "html")],
      ["Host example.ubc.ca is weird", (coverage) => (coverage.status = "weird")],
      ["Unexpected coverage pipeline", (coverage) => (coverage.pipeline = "other")],
      ["Unexpected coverage mode", (coverage) => (coverage.mode = "other")],
      ["Invalid coverage site name", (coverage) => (coverage.site_name = "")],
      ["Invalid coverage site name", (coverage) => (coverage.site_name = 1)],
      ["Invalid coverage discovery notes", (coverage) => (coverage.discovery_notes = [1])],
      ["Coverage count mismatch", (coverage) => (coverage.articles = 2)],
      ["Incomplete source discovery", (coverage) => (coverage.discovery_errors = ["failed"])],
    ];
    for (const [message, mutate] of cases) {
      const { root } = await validRoot();
      await mutateCoverage(root, "example.ubc.ca", mutate);
      await expectFailure(root, message);
    }
  });

  it("accepts archive coverage metadata", async () => {
    const { root } = await validRoot();
    await mutateCoverage(root, "example.ubc.ca", (coverage) => {
      coverage.pipeline = "document-archive-v1";
      coverage.mode = "archive";
    });
    await writeDocumentsIndex(root);
    await expect(checkDocuments(root)).resolves.toMatchObject({ hosts: 1, documents: 1 });
  });

  it("rejects duplicate document URLs across hosts", async () => {
    const root = await temporaryRoot();
    const first = makeArticle("example.ubc.ca");
    const second = makeArticle("other.ubc.ca", first.source_url);
    await writeHost(hostSource("example.ubc.ca"), resultFor("example.ubc.ca", first), root);
    await writeHost(hostSource("other.ubc.ca"), resultFor("other.ubc.ca", second), root);
    await writeDocumentsIndex(root);
    await expectFailure(root, "Duplicate document URL across hosts");
  });

  it("rejects missing, malformed and stale root indexes", async () => {
    {
      const { root } = await validRoot();
      await unlink(path.join(root, "documents-index.json"));
      await expectFailure(root, "Missing documents index");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => (index.format = "other"));
      await expectFailure(root, "Unexpected documents index format");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => (index.hosts = {}));
      await expectFailure(root, "Documents index hosts must be an array");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => {
        const hosts = index.hosts as Array<Record<string, unknown>>;
        hosts.push({ ...hosts[0]! });
      });
      await expectFailure(root, "Duplicate host in documents index");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => {
        index.hosts = [];
      });
      await expectFailure(root, "Documents index host list does not match stored hosts");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => {
        const hosts = index.hosts as Array<Record<string, unknown>>;
        hosts[0]!.title = "Wrong title";
      });
      await expectFailure(root, "Documents index entry mismatch");
    }
    {
      const { root } = await validRoot();
      await mutateIndex(root, (index) => {
        (index.totals as Record<string, number>).articles = 99;
      });
      await expectFailure(root, "Documents index totals mismatch");
    }
  });
});
