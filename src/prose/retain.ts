import { readFile } from "node:fs/promises";
import path from "node:path";
import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR } from "../core/output.ts";
import { compareStrings } from "../core/utils.ts";
import { object, string } from "../documents/source.ts";
import { urlKey, type CollectionResult, type InventoryEntry, type ProseArticle, type ProseSource } from "./model.ts";

/** Marks inventory provenance of a row kept from the previous run instead of fetched again. */
export const RETAINED_BY = "Retained from the earlier inventory";

const DUPLICATE_REASON = "Same canonical URL or publisher record identifier as another article.";

/**
 * Adds rows an earlier run collected to this run's result for every URL this run did not decide
 * about. A bounded or interrupted crawl therefore never deletes pages it did not fetch again:
 * the URL stays collected with its stored article, and a URL the current run processed keeps the
 * current disposition.
 *
 * Returns the number of inventory rows carried over. Malformed or missing previous artifacts
 * carry nothing; a broken previous folder is an error rather than a silent reset.
 */
export async function retainEarlierSource(
  source: ProseSource,
  result: CollectionResult,
  root = DATA_DIR,
): Promise<number> {
  let articles: unknown;
  let inventory: unknown;
  try {
    articles = JSON.parse(await readFile(path.join(root, "prose", source.key, "articles.json"), "utf8"));
    inventory = await readChunkedArray(root, `prose/${source.key}/_inventory.json`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw error;
  }
  if (!Array.isArray(articles)) throw new Error(`Prose articles are not a row array: ${source.key}`);
  if (!Array.isArray(inventory)) throw new Error(`Prose inventory is not a row array: ${source.key}`);
  const stored = new Map<string, ProseArticle>();
  for (const raw of articles) {
    const article = object(raw) as unknown as ProseArticle;
    const id = string(article.id);
    if (id) stored.set(id, article);
  }
  // A deferred URL was not fetched, so the earlier collected page for it still stands.
  const decided = new Set(result.inventory.filter((row) => row.status !== "deferred").map((row) => urlKey(row.url)));
  const deferred = new Map(
    result.inventory.filter((row) => row.status === "deferred").map((row) => [urlKey(row.url), row]),
  );
  const keptIds = new Set(result.articles.map((article) => article.id));
  const keptUrls = new Set(result.articles.map((article) => urlKey(article.source_url)));
  const seenUrls = new Set(result.inventory.map((row) => row.url));
  const retainedRows: InventoryEntry[] = [];
  const retainedArticles: ProseArticle[] = [];
  for (const raw of inventory) {
    const row = object(raw) as unknown as InventoryEntry;
    const url = string(row.url);
    if (!url) continue;
    const key = urlKey(url);
    if (decided.has(key)) continue;
    // A deferred row for this URL is replaced by the carried page, so it does not block the carry.
    const pending = deferred.get(key);
    if (seenUrls.has(url) && pending?.url !== url) continue;
    const articleId = string(row.article_id);
    const provenance = [
      ...new Set([
        ...(Array.isArray(row.discovered_by) ? row.discovered_by.map((entry) => string(entry)) : []),
        RETAINED_BY,
      ]),
    ];
    if (row.status === "collected") {
      const article = stored.get(articleId);
      if (!article) continue;
      if (pending) result.inventory.splice(result.inventory.indexOf(pending), 1);
      seenUrls.delete(pending?.url ?? "");
      seenUrls.add(url);
      if (keptIds.has(article.id) || keptUrls.has(urlKey(article.source_url))) {
        // Another URL already accounts for this article, so the carried URL is a second address.
        const kept = result.articles.find((entry) => urlKey(entry.source_url) === urlKey(article.source_url));
        retainedRows.push({
          ...row,
          status: "duplicate",
          reason: DUPLICATE_REASON,
          article_id: kept?.id ?? article.id,
          discovered_by: provenance,
        });
      } else {
        retainedArticles.push(article);
        keptIds.add(article.id);
        keptUrls.add(urlKey(article.source_url));
        retainedRows.push({ ...row, discovered_by: provenance });
      }
    } else if (row.status === "duplicate" && keptIds.has(articleId)) {
      if (pending) result.inventory.splice(result.inventory.indexOf(pending), 1);
      seenUrls.delete(pending?.url ?? "");
      seenUrls.add(url);
      retainedRows.push({ ...row, discovered_by: provenance });
    } else continue;
    decided.add(key);
  }
  if (!retainedRows.length) return 0;
  result.articles.push(...retainedArticles);
  result.articles.sort((a, b) => compareStrings(a.id, b.id));
  result.inventory.push(...retainedRows);
  result.inventory.sort((a, b) => compareStrings(a.url, b.url));
  result.retained = retainedRows.length;
  return retainedRows.length;
}
