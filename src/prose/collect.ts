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
import { siteNameFromHtml } from "./site-name.ts";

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

/**
 * The listing a page belongs to and its page number, when its URL carries one. Catalogs number pages
 * in the path (`/browse/A/184`, `/calendar/2024/page/3`) or in a query (`?page=3`).
 */
function listingPage(url: URL): { prefix: string; page: number } | null {
  const query = url.searchParams.get("page");
  if (query !== null && /^\d+$/.test(query)) {
    const rest = new URLSearchParams(url.search);
    rest.delete("page");
    return { prefix: `${url.pathname}?${rest.toString()}`, page: Number(query) };
  }
  const match = /^(.*\/page)\/(\d+)\/?$/.exec(url.pathname) ?? /^(.*)\/(\d+)\/?$/.exec(url.pathname);
  if (!match) return null;
  const page = Number(match[2]);
  if (!Number.isInteger(page)) return null;
  return { prefix: match[1]!, page };
}

/** Highest page a listing declares for itself in a `Page N of M` line, or null when it states none. */
export function declaredLastPage(text: string): number | null {
  const match = /^page\s+\d+\s+of\s+(\d+)/im.exec(text);
  if (!match) return null;
  const total = Number(match[1]);
  return Number.isInteger(total) && total > 0 ? total : null;
}

/** True when a line is one or more Markdown links and nothing else. */
function linkLine(line: string): boolean {
  return line.replace(/\[[^\]]*\]\([^)]*\)/g, "").trim() === "";
}

/**
 * True when the body is only the page's own numbering and its previous/next controls. A catalog
 * answers a page past the end of a listing with that pagination and no entries at all, and storing
 * that as an article records a page whose only text is `Page 184 of 8`.
 */
export function paginationStub(markdown: string, base: string): boolean {
  let marker = false;
  let links = 0;
  for (const raw of markdown.split("\n")) {
    const line = raw.replace(/\u00a0/g, " ").trim();
    if (!line) continue;
    if (/^page \d+ of \d+/i.test(line)) {
      marker = true;
      continue;
    }
    if (/^([-*_])\1{2,}$/.test(line) || /^\\.?\.{2,}$/.test(line)) continue;
    // A line of page controls still links only to pages of this listing; an entry line does not.
    if (linkLine(line)) {
      for (const match of line.matchAll(/\[[^\]]*\]\(([^)]*)\)/g)) {
        links++;
        if (!listingSibling(match[1]!, base)) return false;
      }
      continue;
    }
    return false;
  }
  return marker && links > 0;
}

/**
 * True when a link is another page of the listing the base page belongs to. Catalogs answer a page
 * past their end with an empty listing that still links to pages of the same listing, so a crawl
 * that follows those links walks page numbers forever and never reaches an article.
 */
export function listingSibling(link: string, base: string): boolean {
  let from: URL;
  let to: URL;
  try {
    from = new URL(base);
    to = new URL(link);
  } catch {
    return false;
  }
  if (from.origin !== to.origin) return false;
  const left = listingPage(from);
  const right = listingPage(to);
  if (!left || !right) return false;
  return left.prefix === right.prefix && left.page !== right.page;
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
  const follow = (html: string, base: string, deadTail = false, prose = "") => {
    if (source.followLinks === false) return;
    const links = articleLinks(html, source, base, allowedHosts);
    // A listing states its last page, and a catalog still answers a page past it with pagination
    // and no entries, so a page number above that last page is never worth a request.
    const last = listingPage(new URL(base)) ? declaredLastPage(prose) : null;
    for (const link of links) {
      // A page that yields no article is a listing page, and one of its page links only queues
      // another empty page of the same listing. Follow everything else, so nothing real is lost.
      if (deadTail && listingSibling(link, base)) continue;
      if (last !== null && listingSibling(link, base)) {
        const sibling = listingPage(new URL(link));
        if (sibling && sibling.page > last) continue;
      }
      const url = sourceUrl(link);
      const key = urlKey(url);
      if (queued.has(key)) continue;
      queued.add(key);
      queue.push({ url, discoveredBy: [base], modified: null });
    }
  };
  // The declared root's own title names the whole site; every other page title names a page.
  const roots = new Set((source.roots ?? [`https://${source.host}/`]).map((url) => urlKey(url)));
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
    const captureSiteName = (html: string | undefined) => {
      if (result.site_name || !html || !roots.has(urlKey(entry.url))) return;
      const name = siteNameFromHtml(source.host, html);
      if (name) result.site_name = name;
    };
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
      // A source root is fetched as a page even when discovery supplied its body, because the CMS
      // body has no <title> and the homepage title names the site.
      if (
        entry.html !== undefined &&
        entryTitle &&
        entry.retrievedAt &&
        !needsRenderedHtml(entry.html) &&
        !roots.has(urlKey(entry.url))
      ) {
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
        captureSiteName(entry.html);
      } else {
        let response = await client.getPage(entry.url);
        captureSiteName(response.body);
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
          follow(response.body, response.url, true);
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
          captureSiteName(rendered.body);
          response = rendered;
        }
        input.upstreamId = entry.upstreamId ?? input.upstreamId;
        input.apiUrl = entry.apiUrl ?? null;
        input.sourceModifiedAt ??= entry.modified;
        linkHtml = response.body;
      }
      inventory.resolved_url = input.url;
      const resolvedExclusion = source.scope(input.url, plainText(input.title), entry.recordType);
      if (resolvedExclusion) {
        inventory.status = "excluded";
        inventory.reason = resolvedExclusion;
        continue;
      }
      const article = makeArticle(source, input);
      const stub = Boolean(article && paginationStub(article.content_markdown ?? "", article.source_url));
      follow(linkHtml, input.url, !article || stub, article?.content_markdown ?? "");
      if (!article || stub) {
        inventory.status = "no_prose";
        inventory.reason = stub
          ? "Page repeats only its own page numbering and controls; the entries it lists live on other pages."
          : "No article text remains after removing executable/interactive content.";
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
