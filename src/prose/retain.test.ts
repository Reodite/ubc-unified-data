import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { makeArticle, type CollectionResult, type InventoryEntry, type ProseSource } from "./model.ts";
import { writeProseCategory } from "./output.ts";
import { retainEarlierSource, RETAINED_BY } from "./retain.ts";

const source: ProseSource = {
  key: "example",
  title: "Public student guidance",
  host: "example.ubc.ca",
  campus: "vancouver",
  strategy: "sitemap",
  scope: () => null,
};

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "prose-retain-"));
  directories.push(root);
  return root;
}

function article(url: string, title: string) {
  const made = makeArticle(source, {
    url,
    title,
    html: `<p>${"Published guidance. ".repeat(20)}</p>`,
    retrievedAt: "2026-09-11T00:00:00Z",
  });
  if (!made) throw new Error("Fixture article is empty");
  return made;
}

function row(url: string, status: InventoryEntry["status"], articleId: string | null): InventoryEntry {
  return {
    url,
    discovered_by: ["https://example.ubc.ca/sitemap.xml"],
    source_modified_at: null,
    status,
    reason: status === "collected" ? null : "Fixture reason.",
    article_id: articleId,
  };
}

async function earlierRun(root: string, urls: string[]): Promise<void> {
  const articles = urls.map((url) => article(url, `Guide ${url}`));
  await writeProseCategory(
    source,
    {
      source: source.key,
      articles,
      inventory: articles.map((item) => row(item.source_url, "collected", item.id)),
      discoveryErrors: [],
      discoveryNotes: [],
    },
    root,
  );
}

describe("retaining earlier collected pages", () => {
  it("keeps a page an earlier run collected when this run defers or drops it", async () => {
    const root = await temporaryRoot();
    await earlierRun(root, ["https://example.ubc.ca/a", "https://example.ubc.ca/b", "https://example.ubc.ca/c"]);
    const first = article("https://example.ubc.ca/a", "Guide https://example.ubc.ca/a");
    const result: CollectionResult = {
      source: source.key,
      articles: [first],
      inventory: [
        row("https://example.ubc.ca/a", "collected", first.id),
        {
          ...row("https://example.ubc.ca/d", "deferred", null),
          reason: "Per-source crawl budget reached before this URL was fetched; a later run continues here.",
        },
      ],
      discoveryErrors: [],
      discoveryNotes: [],
      budget: { pages: 1, seconds: 5, limit_pages: 1, limit_seconds: 60 },
    };
    const retained = await retainEarlierSource(source, result, root);
    expect(retained).toBe(2);
    expect(result.articles.map((entry) => entry.source_url).sort()).toEqual([
      "https://example.ubc.ca/a",
      "https://example.ubc.ca/b",
      "https://example.ubc.ca/c",
    ]);
    const keptB = result.inventory.find((entry) => entry.url === "https://example.ubc.ca/b");
    expect(keptB).toMatchObject({ status: "collected" });
    expect(keptB?.discovered_by).toContain(RETAINED_BY);
    expect(result.inventory.filter((entry) => entry.status === "deferred")).toHaveLength(1);

    const summary = await writeProseCategory(source, result, root);
    expect(summary.status).toBe("bounded");
    expect(summary.articles).toBe(3);
    const markdown = await readdir(path.join(root, "prose", source.key, "markdown"));
    expect(markdown).toHaveLength(3);
  });

  it("keeps an earlier page that this run only deferred", async () => {
    const root = await temporaryRoot();
    const guide = article("https://example.ubc.ca/guide", "Guide");
    await writeProseCategory(
      source,
      {
        source: source.key,
        articles: [guide],
        inventory: [row("https://example.ubc.ca/guide", "collected", guide.id)],
        discoveryErrors: [],
        discoveryNotes: [],
      },
      root,
    );
    const result: CollectionResult = {
      source: source.key,
      articles: [],
      inventory: [
        {
          ...row("https://example.ubc.ca/guide", "deferred", null),
          reason: "Per-source crawl budget reached before this URL was fetched; a later run continues here.",
        },
      ],
      discoveryErrors: [],
      discoveryNotes: [],
      budget: { pages: 0, seconds: 1, limit_pages: 0, limit_seconds: 60 },
    };
    expect(await retainEarlierSource(source, result, root)).toBe(1);
    expect(result.articles.map((entry) => entry.source_url)).toEqual(["https://example.ubc.ca/guide"]);
    expect(result.inventory).toHaveLength(1);
    expect(result.inventory[0]).toMatchObject({ status: "collected", article_id: guide.id });
    const summary = await writeProseCategory(source, result, root);
    expect(summary.status).toBe("complete");
    expect(summary.dispositions).toMatchObject({ collected: 1, deferred: 0 });
  });

  it("replaces a deferred row with the earlier duplicate row at the same URL", async () => {
    const root = await temporaryRoot();
    const guide = article("https://example.ubc.ca/guide", "Guide");
    const listing = "https://example.ubc.ca/listing?page=0";
    await writeProseCategory(
      source,
      {
        source: source.key,
        articles: [guide],
        inventory: [
          row("https://example.ubc.ca/guide", "collected", guide.id),
          { ...row(listing, "duplicate", guide.id), resolved_url: "https://example.ubc.ca/guide" },
        ],
        discoveryErrors: [],
        discoveryNotes: [],
      },
      root,
    );
    const result: CollectionResult = {
      source: source.key,
      articles: [guide],
      inventory: [
        row("https://example.ubc.ca/guide", "collected", guide.id),
        {
          ...row(listing, "deferred", null),
          reason: "Per-source crawl budget reached before this URL was fetched; a later run continues here.",
        },
      ],
      discoveryErrors: [],
      discoveryNotes: [],
    };
    expect(await retainEarlierSource(source, result, root)).toBe(1);
    expect(result.inventory.map((entry) => entry.url)).toEqual(["https://example.ubc.ca/guide", listing]);
    expect(result.inventory.find((entry) => entry.url === listing)?.status).toBe("duplicate");
    expect(result.inventory.filter((entry) => entry.status === "deferred")).toHaveLength(0);
  });

  it("records a carried URL as a duplicate when its article is already kept", async () => {
    const root = await temporaryRoot();
    const guide = article("https://example.ubc.ca/guide", "Guide");
    await writeProseCategory(
      source,
      {
        source: source.key,
        articles: [guide],
        inventory: [
          row("https://example.ubc.ca/guide", "collected", guide.id),
          row("https://example.ubc.ca/guide-alias", "collected", guide.id),
        ],
        discoveryErrors: [],
        discoveryNotes: [],
      },
      root,
    );
    const result: CollectionResult = {
      source: source.key,
      articles: [guide],
      inventory: [row("https://example.ubc.ca/guide", "collected", guide.id)],
      discoveryErrors: [],
      discoveryNotes: [],
    };
    expect(await retainEarlierSource(source, result, root)).toBe(1);
    expect(result.articles).toHaveLength(1);
    expect(result.inventory.find((entry) => entry.url.endsWith("guide-alias"))).toMatchObject({
      status: "duplicate",
      article_id: guide.id,
    });
    const summary = await writeProseCategory(source, result, root);
    expect(summary.articles).toBe(1);
    expect(summary.dispositions).toMatchObject({ collected: 1, duplicate: 1 });
  });

  it("keeps the disposition this run recorded for a URL it did fetch", async () => {
    const root = await temporaryRoot();
    await earlierRun(root, ["https://example.ubc.ca/a"]);
    const result: CollectionResult = {
      source: source.key,
      articles: [],
      inventory: [row("https://example.ubc.ca/a", "no_prose", null)],
      discoveryErrors: [],
      discoveryNotes: [],
    };
    expect(await retainEarlierSource(source, result, root)).toBe(0);
    expect(result.articles).toEqual([]);
    expect(result.inventory.map((entry) => entry.status)).toEqual(["no_prose"]);
  });

  it("carries nothing from a source that has no earlier folder", async () => {
    const root = await temporaryRoot();
    const result: CollectionResult = {
      source: source.key,
      articles: [],
      inventory: [],
      discoveryErrors: [],
      discoveryNotes: [],
    };
    expect(await retainEarlierSource(source, result, root)).toBe(0);
    expect(result.retained).toBeUndefined();
  });
});
