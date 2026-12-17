import { load, type CheerioAPI } from "cheerio";
import type { Cheerio } from "cheerio";
import type { AnyNode } from "domhandler";
import { plainText, webUrl } from "../documents/source.ts";
import { publicUbcUrl, type FetchResponse } from "./fetch.ts";
import type { ArticleInput, HostSource } from "./model.ts";
import { normalizedHref, secureUbcLink } from "./urls.ts";

const ASSET =
  /\.(?:pdf|docx?|xlsx?|pptx?|zip|gz|png|jpe?g|gif|webp|svg|ico|mp[34]|mov|avi|ics|xml|json|csv|txt|woff2?|ttf)(?:$|\/)/i;
const SHORTCODE =
  /\[(?:\/?(?:vc_|et_pb_|fusion_|ubc_|titled_box|column|row|accordion|tab|display-posts)[\w-]*)(?:\s|\]|=)/i;
const BOILERPLATE =
  "script,style,noscript,template,nav,[role=navigation],.breadcrumb,.breadcrumbs,.site-header,.site-footer,.navbar,.ubc7-back-to-top,.share-links,.social-share,.addtoany_share_save_container,svg[aria-hidden=true],#secondary-navigation,.region-help,#comments-template,#comments,#respond,.comments-area,.entry-meta,.entry-utility,.byline,.entry-byline,.entry-date,.read-more,#primary.sidebar,#primary-secondary.sidebar,#secondary.sidebar";
const INTERSTITIAL_HEADING = /^(?:search(?: results)?|site search|log ?in|sign ?in|page not found|404)\b/i;

/**
 * Choose the page's own heading, preferring one inside the main content region: site chrome
 * sometimes publishes a hidden search or login heading ahead of the article.
 */
function articleHeading($: CheerioAPI): string {
  const usable = $("h1")
    .toArray()
    .filter((element) => !INTERSTITIAL_HEADING.test(plainText($(element).html() ?? "").trim()));
  const scoped = usable.find(
    (element) => $(element).closest("main,article,#content,[role=main],.region-content").length > 0,
  );
  const picked = scoped ?? usable[0];
  return (picked ? $(picked).html() : null) || $("h1").first().html() || $(".s-la-faq-title").first().html() || "";
}

export class NonArticleError extends Error {
  override name = "NonArticleError";
}

export class NoProseError extends Error {
  override name = "NoProseError";
}

export class AccessInterstitialError extends Error {
  override name = "AccessInterstitialError";
}

export function needsRenderedHtml(html: string | undefined): boolean {
  return !html || !plainText(html) || SHORTCODE.test(html);
}

/** Matches page titles a bot wall, CAPTCHA, login gate or not-found page uses instead of content. */
export function interstitialTitle(title: string): boolean {
  return /just a moment|access denied|captcha|sign in.*cwl|cwl.*login|page not found|404 not found/i.test(title);
}

export function articleLinks(
  html: string,
  source: HostSource,
  base: string,
  hosts: ReadonlySet<string> = new Set([source.host]),
): string[] {
  const $ = load(html);
  const found = new Set<string>();
  $("a[href]").each((_, node) => {
    const raw = $(node).attr("href")?.trim();
    if (!raw || raw.startsWith("#")) return;
    const resolved = webUrl(normalizedHref(raw), base);
    if (!resolved) return;
    const url = new URL(resolved);
    if (!hosts.has(url.hostname) || ASSET.test(url.pathname)) return;
    for (const key of [...url.searchParams.keys()]) {
      if (/^(?:utm_|_ga|fbclid|gclid)/.test(key)) url.searchParams.delete(key);
    }
    if ([...url.searchParams].some(([key, value]) => !["p", "page", "paged"].includes(key) || !/^\d+$/.test(value)))
      return;
    url.hash = "";
    try {
      if (source.scope(url.href) === null) found.add(publicUbcUrl(secureUbcLink(url.href)));
    } catch {
      return;
    }
  });
  return [...found];
}

/**
 * Publishers often declare the unpaginated URL as canonical, which would merge every
 * listing page into one article. Keep a nonzero page parameter so each listing page
 * contributes its own links.
 */
function keepsListingPage(responseUrl: string, canonicalUrl: string): boolean {
  const page = new URL(responseUrl).searchParams.get("page");
  return page !== null && page !== "0" && !new URL(canonicalUrl).searchParams.has("page");
}

/** Extract page content without global navigation; collapsed FAQ panels remain in document order. */
export function extractArticle(response: FetchResponse, source: HostSource): ArticleInput {
  return extractArticleFromDom(load(response.body), response, source);
}

/** Extract from a parsed page, including any site-specific structural normalization. */
export function extractArticleFromDom($: CheerioAPI, response: FetchResponse, source: HostSource): ArticleInput {
  const pageTitle = $("title").text().trim();
  const fullArticle = $("#primary-content article.node--view-mode-full, main article").first();
  const pageTypes = `${$("body").attr("class") ?? ""} ${fullArticle.attr("class") ?? ""}`;
  if (
    /\b(?:node--type-|node-type-|type-)(?:ubc-profile|student-listing|profile|alumni-profile|ubc-event|event|ajde_events|page-sandbox)\b/.test(
      pageTypes,
    ) ||
    /\b(?:single|singular)-(?:profile|alumni-profile)(?:\s|$|-\d)/.test(pageTypes)
  )
    throw new NonArticleError(
      `Publisher identifies a profile, student listing, event or sandbox rather than a prose article: ${response.url}`,
    );
  if (interstitialTitle(pageTitle))
    throw new AccessInterstitialError(`Access interstitial instead of article content: ${response.url}`);
  const canonicalValue = $("link[rel=canonical]").attr("href");
  const responseUrl = publicUbcUrl(response.url);
  const declaredCanonical = canonicalValue ? publicUbcUrl(secureUbcLink(canonicalValue, response.url)) : responseUrl;
  const canonical =
    (source.preservePage ?? []).includes(new URL(responseUrl).pathname.replace(/\/+$/, "")) &&
    keepsListingPage(responseUrl, declaredCanonical)
      ? responseUrl
      : declaredCanonical;
  const headingHtml = articleHeading($);
  const headingText = plainText(headingHtml);
  const pageTitleText = plainText(pageTitle.split(/\s[|–]\s/)[0] ?? "");
  const pathTitle = decodeURIComponent(new URL(canonical).pathname)
    .replace(/\/+$/, "")
    .split("/")
    .pop()
    ?.replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
  const derivedTitle = pathTitle || new URL(canonical).hostname;
  const title = headingText ? headingHtml : pageTitleText || derivedTitle;
  const selectors = [
    ...new Set([
      ...(source.selectors ?? []),
      ...(source.strictSelectors
        ? []
        : [
            ".s-la-faq-answer",
            ".entry-content",
            "#s-lg-guide-main",
            ".admissions-content",
            "article .field--name-body",
            "article .field-name-body",
            "#wsite-content",
            "#unit-content",
            ".region-content",
            "article",
            "main",
            "#content",
            "[role=main]",
          ]),
    ]),
  ];
  let html: string | null = null;
  let matchedContainer = false;
  let selected = "";
  for (const selector of selectors) {
    const candidates = $(selector);
    const roots = contentRoots($, candidates);
    if (!roots.length) continue;
    matchedContainer = true;
    const fragment = load(
      roots
        .toArray()
        .map((element) => $.html(element))
        .join("\n"),
      {},
      false,
    );
    fragment(BOILERPLATE).remove();
    fragment("h1")
      .filter((_, element) => plainText(fragment(element).html() ?? "") === plainText(title))
      .remove();
    if (plainText(fragment.root().html() ?? "") || fragment("img,iframe,video,audio,object,embed,canvas,svg").length) {
      html = fragment.root().html() ?? "";
      selected = selector;
      break;
    }
    if (selector === ".entry-content" && ["learningcommons.ubc.ca", "vancouver.housing.ubc.ca"].includes(source.host)) {
      html = "";
      selected = selector;
      break;
    }
  }
  if (html === null && matchedContainer) html = "";
  if (html === null) {
    // Legacy table-layout pages carry their text without a semantic container; keep the body when
    // it holds prose of its own, and mark the article so the added chrome stays visible.
    const bodyRoot = load($("body").html() ?? "", {}, false);
    bodyRoot(BOILERPLATE).remove();
    bodyRoot("header,footer,nav,.header,.footer").remove();
    const bodyHtml = bodyRoot.root().html() ?? "";
    if ((headingText || pageTitleText) && plainText(bodyHtml).length >= 400) {
      html = bodyHtml;
      selected = "body";
    }
  }
  if (html === null) throw new NoProseError(`No recognized prose container at ${response.url}`);
  const id = /\b(?:page-id|postid|page-node)-(\d+)\b/.exec($("body").attr("class") ?? "")?.[1];
  const modified =
    $("meta[property='article:modified_time'],meta[property='og:updated_time']").first().attr("content") || null;
  return {
    url: canonical,
    title,
    html: /\b(?:archive|post-type-archive(?:-\S+)?)\b/.test($("body").attr("class") ?? "") ? "" : html,
    upstreamId: id,
    retrievedAt: response.retrieved_at,
    sourceModifiedAt: modified,
    warnings: [
      ...(headingText || pageTitleText ? [] : [`Title derived from the source URL; the page exposes no usable title.`]),
      ...(SHORTCODE.test(html)
        ? [`Unexpanded source shortcode remains in ${selected}; review the rendered page.`]
        : []),
      ...(selected === "body"
        ? ["Page exposes no semantic content container; the extracted body can include surrounding text."]
        : []),
    ],
  };
}

/** Select outermost matches so nested containers contribute their content only once. */
export function contentRoots<T extends AnyNode>($: CheerioAPI, candidates: Cheerio<T>): Cheerio<T> {
  const nodes = new Set<AnyNode>(candidates.toArray());
  return candidates.filter(
    (_, node) =>
      !$(node)
        .parents()
        .toArray()
        .some((parent) => nodes.has(parent)),
  );
}
