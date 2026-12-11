import { readChunkedArray } from "../core/chunked-json.ts";
import { DATA_DIR } from "../core/output.ts";
import { compareStrings } from "../core/utils.ts";
import { object, plainText, string } from "../documents/source.ts";
import { BudgetMeter, DEFAULT_SOURCE_BUDGET, type SourceBudget } from "./budget.ts";
import { fetchDisposition, ProseFetchError, type ProseClient } from "./client.ts";
import { discoverDrupal, discoverLinks, discoverSitemaps, discoverWordpress, sourceHosts } from "./discovery.ts";
import {
  AccessInterstitialError,
  articleLinks,
  extractArticle,
  needsRenderedHtml,
  NonArticleError,
  NoProseError,
} from "./html.ts";
import {
  makeArticle,
  mergeDiscovery,
  urlKey,
  type ArticleInput,
  type CollectionResult,
  type DiscoveryEntry,
  type InventoryEntry,
  type ProseSource,
} from "./model.ts";

/**
 * Absent optional CMS APIs are normal: robots rules, unpublished post types and broken REST
 * collections are discovery accelerators that fail, not gaps in the declared inventory.
 */
function optionalDiscovery(source: ProseSource, error: unknown): string | null {
  if (source.strategy === "links" || source.strategy === "mirror") return null;
  if (error instanceof ProseFetchError) {
    const missing = error.status !== null && (error.status >= 500 || [401, 403, 404, 410, 429].includes(error.status));
    const absent = error.kind !== "nonarticle" && (error.kind !== "http" || missing);
    // An unreachable host is an availability fact about the endpoint, not a defect in discovery.
    if (error.kind === "network") return `Optional discovery endpoint unreachable: ${error.message}`;
    return absent ? `Optional discovery endpoint unavailable: ${error.message}` : null;
  }
  if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name))
    return `Optional discovery endpoint timed out: ${error.message}`;
  if (
    error instanceof Error &&
    /ECONNREFUSED|ENOTFOUND|getaddrinfo|socket hang up|ETIMEDOUT|browser escalation failed/.test(error.message)
  )
    return `Optional discovery endpoint unreachable: ${error.message}`;
  return error instanceof Error &&
    /WordPress|JSON:API|wp-json\/|\/jsonapi|No exposed prose|Not a public UBC content endpoint|robots\.txt|HTTP (?:401|5\d\d)/.test(
      error.message,
    )
    ? `Optional discovery endpoint unavailable: ${error.message}`
    : null;
}

/**
 * URLs an earlier run already collected. A resumed crawl visits them after the pages no run has
 * fetched, so its budget goes to new work instead of re-reading what the corpus already holds.
 */
export async function collectedEarlier(source: ProseSource, root = DATA_DIR): Promise<Set<string>> {
  const collected = new Set<string>();
  let rows: unknown[];
  try {
    rows = await readChunkedArray(root, `prose/${source.key}/_inventory.json`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return collected;
    throw error;
  }
  for (const raw of rows) {
    const row = object(raw);
    const url = string(row.url);
    if (url && (row.status === "collected" || row.status === "duplicate")) collected.add(urlKey(url));
  }
  return collected;
}

/**
 * URLs a previous run recorded as deferred. A resumed run starts with them, because the current
 * link discovery may no longer reach the page that first pointed at them.
 */
export async function deferredEarlier(source: ProseSource, root = DATA_DIR): Promise<string[]> {
  let rows: unknown[];
  try {
    rows = await readChunkedArray(root, `prose/${source.key}/_inventory.json`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const urls: string[] = [];
  for (const raw of rows) {
    const row = object(raw);
    const url = string(row.url);
    if (url && row.status === "deferred") urls.push(url);
  }
  return urls;
}

/** Moves pages no run has collected ahead of the ones the corpus already holds, keeping their order. */
export function uncollectedFirst<T extends { url: string }>(queue: T[], collected: ReadonlySet<string>): T[] {
  return queue.sort(
    (left, right) => Number(collected.has(urlKey(left.url))) - Number(collected.has(urlKey(right.url))),
  );
}

export function extractionDisposition(error: unknown): InventoryEntry["status"] {
  if (error instanceof NonArticleError) return "excluded";
  if (error instanceof NoProseError) return "no_prose";
  if (error instanceof AccessInterstitialError) return "unavailable";
  if (error instanceof ProseFetchError) return fetchDisposition(error);
  if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)) return "unavailable";
  return "failed";
}

export async function collectLiveSource(
  source: ProseSource,
  client: ProseClient,
  progress: (message: string) => void = () => {},
  budget: SourceBudget = DEFAULT_SOURCE_BUDGET,
): Promise<CollectionResult> {
  const result: CollectionResult = {
    source: source.key,
    articles: [],
    inventory: [],
    discoveryErrors: [],
    discoveryNotes: [],
  };
  if (source.retired) {
    result.discoveryNotes.push(source.retired);
    for (const root of source.roots ?? [`https://${source.host}/`]) {
      result.inventory.push({
        url: root,
        discovered_by: ["Declared public source root"],
        source_modified_at: null,
        status: "excluded",
        reason: source.retired,
        article_id: null,
      });
    }
    return result;
  }
  const allowedHosts = await sourceHosts(source, client);
  const discovered: DiscoveryEntry[] = [];
  const sitemaps = (from: ProseSource, to: ProseClient) => discoverSitemaps(from, to, allowedHosts);
  const strategies =
    source.strategy === "wordpress"
      ? [discoverWordpress, sitemaps, discoverLinks]
      : source.strategy === "drupal"
        ? [discoverDrupal, sitemaps, discoverLinks]
        : source.strategy === "auto"
          ? [sitemaps, discoverLinks, discoverWordpress, discoverDrupal]
          : source.strategy === "links"
            ? []
            : [sitemaps, discoverLinks];
  for (const discover of strategies) {
    try {
      const found = await discover(source, client);
      discovered.push(...found.entries);
      for (const error of found.errors) {
        const optional = optionalDiscovery(source, new Error(error));
        if (optional) result.discoveryNotes.push(optional);
        else result.discoveryErrors.push(error);
      }
      result.discoveryNotes.push(...found.notes, ...found.inventories.map((url) => `Inventory: ${url}`));
    } catch (error) {
      const optional = optionalDiscovery(source, error);
      if (optional) result.discoveryNotes.push(optional);
      else result.discoveryErrors.push(String(error));
    }
  }
  discovered.push(
    ...(source.roots ?? []).map((url) => ({ url, discoveredBy: ["Declared public source root"], modified: null })),
  );
  const sourceUrl = (value: string): string => {
    const url = new URL(value);
    if (url.hostname === `www.${source.host}` || `www.${url.hostname}` === source.host) {
      url.hostname = source.host;
      return url.href;
    }
    return value;
  };
  const queue = mergeDiscovery(discovered.map((entry) => ({ ...entry, url: sourceUrl(entry.url) })));
  const fetchedEarlier = await collectedEarlier(source);
  const queued = new Set(queue.map((entry) => urlKey(entry.url)));
  for (const url of await deferredEarlier(source)) {
    const key = urlKey(url);
    if (queued.has(key)) continue;
    queued.add(key);
    queue.push({ url, discoveredBy: ["Deferred by an earlier run"], modified: null });
  }
  uncollectedFirst(queue, fetchedEarlier);
  const follow = (html: string, base: string) => {
    if (source.followLinks === false) return;
    for (const link of articleLinks(html, source, base, allowedHosts)) {
      const url = sourceUrl(link);
      const key = urlKey(url);
      if (queued.has(key)) continue;
      queued.add(key);
      queue.push({ url, discoveredBy: [base], modified: null });
    }
  };
  const byUrl = new Map<string, string>();
  const byId = new Map<string, string>();
  progress(`${source.key}: ${queue.length} inventory URLs before scope filtering`);
  let done = 0;
  const meter = new BudgetMeter(budget);
  while (queue.length) {
    if (meter.exhausted) break;
    const entry = queue.shift()!;
    meter.count();
    const inventory: InventoryEntry = {
      url: entry.url,
      discovered_by: entry.discoveredBy,
      source_modified_at: entry.modified,
      status: "failed",
      reason: null,
      article_id: null,
    };
    result.inventory.push(inventory);
    const excluded = !allowedHosts.has(new URL(entry.url).hostname)
      ? "Different source host; not traversed from this inventory."
      : source.scope(entry.url, plainText(entry.title ?? ""), entry.recordType);
    if (excluded || entry.protected) {
      inventory.status = "excluded";
      inventory.reason = excluded ?? "Source API marks the record protected or not published.";
      continue;
    }
    try {
      let input: ArticleInput;
      let linkHtml: string;
      const entryTitle = plainText(entry.title ?? "");
      if (entry.html !== undefined && entryTitle && entry.retrievedAt && !needsRenderedHtml(entry.html)) {
        input = {
          url: entry.url,
          title: entryTitle,
          html: entry.html,
          upstreamId: entry.upstreamId,
          apiUrl: entry.apiUrl,
          sourceModifiedAt: entry.modified,
          retrievedAt: entry.retrievedAt,
        };
        linkHtml = entry.html;
      } else {
        let response = await client.getPage(entry.url);
        const redirectedScope = source.scope(response.url, plainText(entry.title ?? ""), entry.recordType);
        if (redirectedScope) {
          inventory.status = "excluded";
          inventory.reason = redirectedScope;
          inventory.resolved_url = response.url;
          continue;
        }
        try {
          input = extractArticle(response, source);
        } catch (error) {
          follow(response.body, response.url);
          // A script shell or access wall can still serve prose when the browser renders it, but a
          // page that already renders text without a prose container has none to recover.
          const escalates =
            error instanceof AccessInterstitialError ||
            (error instanceof NoProseError && needsRenderedHtml(response.body));
          if (!client.renders || !escalates) throw error;
          const rendered = await client.getRendered(response.url);
          const renderedScope = source.scope(rendered.url, plainText(entry.title ?? ""), entry.recordType);
          if (renderedScope) {
            inventory.status = "excluded";
            inventory.reason = renderedScope;
            inventory.resolved_url = rendered.url;
            continue;
          }
          input = extractArticle(rendered, source);
          response = rendered;
        }
        input.upstreamId = entry.upstreamId ?? input.upstreamId;
        input.apiUrl = entry.apiUrl ?? null;
        input.sourceModifiedAt ??= entry.modified;
        linkHtml = response.body;
      }
      inventory.resolved_url = input.url;
      follow(linkHtml, input.url);
      const resolvedExclusion = source.scope(input.url, plainText(input.title), entry.recordType);
      if (resolvedExclusion) {
        inventory.status = "excluded";
        inventory.reason = resolvedExclusion;
        continue;
      }
      const article = makeArticle(source, input);
      if (!article) {
        inventory.status = "no_prose";
        inventory.reason = "No article text remains after removing executable/interactive content.";
        continue;
      }
      const duplicate = byUrl.get(urlKey(article.source_url)) ?? byId.get(article.id);
      if (duplicate) {
        const retained = result.articles.find((row) => row.id === duplicate)!;
        if (retained.content_sha256 !== article.content_sha256) {
          retained.warnings.push(
            `Alternative source rendering also found at ${entry.url}; the first collected canonical article is retained.`,
          );
        }
        inventory.status = "duplicate";
        inventory.reason = "Same canonical URL or publisher record identifier as another article.";
        inventory.article_id = duplicate;
      } else {
        result.articles.push(article);
        byUrl.set(urlKey(article.source_url), article.id);
        byId.set(article.id, article.id);
        inventory.status = "collected";
        inventory.article_id = article.id;
      }
    } catch (error) {
      inventory.reason = String(error);
      if (error instanceof ProseFetchError) inventory.http_status = error.status;
      inventory.status = extractionDisposition(error);
    }
    done++;
    if (done % 20 === 0)
      progress(`${source.key}: ${done} fetched/converted, ${queue.length} queued, ${result.articles.length} articles`);
  }
  if (queue.length) {
    // The budget ended the source before its queue did; the pages stay declared for a later run.
    for (const entry of queue) {
      result.inventory.push({
        url: entry.url,
        discovered_by: entry.discoveredBy,
        source_modified_at: entry.modified,
        status: "deferred",
        reason: "Per-source crawl budget reached before this URL was fetched; a later run continues here.",
        article_id: null,
      });
    }
    result.budget = meter.report();
    queue.length = 0;
  }
  result.articles.sort((a, b) => compareStrings(a.id, b.id));
  result.inventory.sort((a, b) => compareStrings(a.url, b.url));
  progress(
    `${source.key}: ${result.articles.length} articles; ${result.inventory.filter((item) => item.status === "failed").length} processing failures`,
  );
  return result;
}
