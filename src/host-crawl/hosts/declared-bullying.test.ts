import { readFileSync } from "node:fs";
import { load, type CheerioAPI } from "cheerio";
import MarkdownIt from "markdown-it";
import { describe, expect, it } from "vitest";
import { assertSafeMarkdown, toSafeMarkdown } from "../../prose/markdown.ts";
import type { Snapshot } from "../contracts.ts";
import { getHostScraper } from "../registry.ts";
import { defineWordpressHost } from "./scraper.ts";

const scraper = getHostScraper("bullyingandharassment.ubc.ca");

const HOME = "https://bullyingandharassment.ubc.ca/";
const CONTENT = "#content > .hentry > .entry-content";
const FRONT = `${CONTENT} > .frontpage`;
const text = (value: string) => value.replace(/\s+/g, " ").trim();
const QUESTIONS = [
  "What led to the complaint?",
  "What behaviour does the complainant consider harassing or bullying?",
  "Did this behaviour occur more than once?",
  "Has this happened to anybody else?",
  "If the complaint was not filed right away, what were the reasons for delay?",
  "How has the behaviour affected you?",
  "What does resolution look like?",
  "Is there anything else I need to know?",
];
const shared = defineWordpressHost({
  hostname: scraper.hostname,
  title: scraper.title,
  scope: scraper.scope,
  selectors: [CONTENT],
  officialHomepage: () => true,
});

function snapshot(fixture: string, pathname = "/"): Snapshot {
  const body = readFileSync(
    new URL(`../../../test/fixtures/host-scrapers/bullyingandharassment.ubc.ca/${fixture}.html`, import.meta.url),
    "utf8",
  );
  return {
    requested_url: new URL(pathname, HOME).href,
    url: new URL(pathname, HOME).href,
    status: 200,
    headers: { "content-type": "text/html; charset=UTF-8" },
    body,
    retrieved_at: "2026-06-03T12:00:00Z",
    bytes: Buffer.byteLength(body),
  };
}

function changed(observation: Snapshot, change: ($: CheerioAPI) => void): Snapshot {
  const $ = load(observation.body);
  change($);
  const body = $.html();
  return { ...observation, body, bytes: Buffer.byteLength(body) };
}

function homepage(change: ($: CheerioAPI) => void): Snapshot {
  return changed(snapshot("homepage"), change);
}

function extract(observation: Snapshot) {
  const result = scraper.extract(observation);
  if (result.kind !== "document") throw new Error(`Unexpected exclusion: ${result.reason}`);
  return { input: result.input, ...toSafeMarkdown(result.input.html, result.input.url) };
}

function render(markdown: string) {
  return load(new MarkdownIt({ html: true }).render(markdown));
}

describe("bullyingAndHarassmentScraper extraction", () => {
  it("preserves every source paragraph, step, qualifier, question and heading in order", () => {
    const observation = snapshot("homepage");
    const source = load(observation.body);
    const result = extract(observation);
    expect(result.input).toMatchObject({
      title: "Home",
      url: HOME,
      upstreamId: "133",
      sourceModifiedAt: null,
      retrievedAt: "2026-06-03T12:00:00Z",
    });
    const $ = render(result.markdown);
    const prose = text($.text());
    const blocks = source(FRONT)
      .find("p,li")
      .toArray()
      .map((node) => text(source(node).text()));
    expect(blocks.length).toBeGreaterThan(30);
    let previous = -1;
    for (const value of blocks) {
      const position = prose.indexOf(value, previous + 1);
      expect(position, value).toBeGreaterThan(previous);
      previous = position;
    }
    expect(
      $("h2,h3,h4")
        .toArray()
        .map((node) => text($(node).text())),
    ).toEqual(
      source(CONTENT)
        .find("h2,h3,h4")
        .toArray()
        .map((node) => text(source(node).text())),
    );
    expect(
      $("li")
        .toArray()
        .map((node) => text($(node).text())),
    ).toEqual(
      source(FRONT)
        .find("li")
        .toArray()
        .map((node) => text(source(node).text())),
    );
    expect(prose).toContain(QUESTIONS.join(" "));
    expect(prose).not.toMatch(/sentinel|legal advice|recommended correction|outdated|editorial clarification/i);
    expect(() => assertSafeMarkdown(result.markdown)).not.toThrow();
  });

  it("retains institutional statements and every citation without rewriting policy names or destinations", () => {
    const observation = snapshot("homepage");
    const source = load(observation.body);
    const result = extract(observation);
    const citations = source(FRONT)
      .find("a")
      .toArray()
      .map((node) => ({
        text: text(source(node).text()),
        url: new URL(source(node).attr("href")!, HOME).href,
      }));
    expect(result.links).toEqual(citations);
    const prose = text(render(result.markdown).text());
    for (const clause of [
      "Bullying or harassment are not acceptable and will not be tolerated at UBC.",
      "At UBC we distinguish discriminatory harassment from bullying or harassment that is not discriminatory based on the protected grounds in the BC Human Rights Code.",
      "Policy SC7 – Discrimination sets out a process for dealing with such harassment",
      "If the behaviour is of a discriminatory nature, related to one of the protected grounds under Human Rights legislation, please contact the Equity and Inclusion office.",
      "Human Resources Advisor for the Vancouver campus and the Director of HR for the Okanagan campus.",
      "Try and be as accurate as possible.",
      "be conscious of your body language and tone of voice.",
      "Ask the complainant to check your notes to ensure that they are accurate.",
    ])
      expect(prose).toContain(clause);
  });

  it("retains all ordered and nested procedure steps without flattening or renumbering", () => {
    const observation = snapshot("article", "/procedure-excerpt/");
    const source = load(observation.body);
    const result = extract(observation);
    expect(result.input).toMatchObject({
      title: "Synthetic procedure excerpt",
      url: `${HOME}procedure-excerpt/`,
      upstreamId: "208",
      sourceModifiedAt: "2026-01-12T10:00:00Z",
      retrievedAt: "2026-06-03T12:00:00Z",
    });
    const $ = render(result.markdown);
    expect($("ol").length).toBe(2);
    const steps = $("ol").first().children("li");
    expect(steps.length).toBe(9);
    expect(steps.toArray().map((node) => text($(node).text()))).toEqual(
      source(`${CONTENT} > ol > li`)
        .toArray()
        .map((node) => text(source(node).text())),
    );
    expect(
      steps
        .eq(4)
        .find("ol > li")
        .toArray()
        .map((node) => text($(node).text())),
    ).toEqual(QUESTIONS);
    expect(
      $("table th")
        .toArray()
        .map((node) => $(node).text()),
    ).toEqual(["Source", "Statement"]);
    expect(text($("blockquote").text())).toBe(text(source(`${CONTENT} > blockquote`).text()));
    expect(result.markdown).toContain("**Information for Supervisors**");
    expect(text($.text())).toContain(text(source("details p").text()));
    expect(result.markdown).not.toMatch(/^# Synthetic procedure excerpt/m);
  });

  it("retains explicit starts on block-separated nested ordered lists through shared Markdown", () => {
    const observation = changed(snapshot("article", "/procedure-excerpt/"), ($) => {
      $(`${CONTENT} > ol`).attr("start", "3");
      const nested = $(`${CONTENT} > ol > li > ol`);
      expect(nested.length).toBe(1);
      const introduction = nested.parent().contents().first();
      expect(text(introduction.text())).toBe(
        "Ask the complainant to describe what happened in detailed, chronological order.",
      );
      introduction.wrap("<p>");
      nested.attr("start", "4");
    });
    const $ = render(extract(observation).markdown);
    expect($("ol").first().attr("start")).toBe("3");
    expect($("ol ol").attr("start")).toBe("4");
    expect(
      $("ol ol > li")
        .toArray()
        .map((node) => text($(node).text())),
    ).toEqual(QUESTIONS);
  });

  it("uses shared safe Markdown and media warnings without embeddings or invented transcripts", () => {
    const result = extract(snapshot("article", "/procedure-excerpt/"));
    expect(() => assertSafeMarkdown(result.markdown)).not.toThrow();
    expect(result.links).toEqual(
      expect.arrayContaining([
        { text: "Resources", url: `${HOME}resources/#policies` },
        {
          text: "Policy SC7 – Discrimination",
          url: "https://universitycounsel.ubc.ca/policies/discrimination-policy/",
        },
        { text: "Synthetic email", url: "mailto:fixture@example.org" },
        { text: "Synthetic telephone", url: "tel:+16045550123" },
        { text: "Synthetic image label", url: `${HOME}files/synthetic-image.png` },
        { text: "Image", url: `${HOME}files/without-alt.png` },
        { text: "Embedded content: Synthetic player", url: "https://media.example.org/synthetic-player" },
        { text: "Embedded content: Synthetic video", url: `${HOME}files/synthetic-video.mp4` },
      ]),
    );
    const $ = render(result.markdown);
    expect($("script,form,input,iframe,video,img,button,[onclick]").length).toBe(0);
    for (const label of ["Unsafe script label", "Unsafe data label", "Credentialed label", "Event attribute sample."])
      expect($.text()).toContain(label);
    expect(result.links.some(({ url }) => /javascript:|data:|secret|user:/.test(url))).toBe(false);
    expect(result.markdown).not.toContain("![");
    expect(result.markdown).not.toMatch(/sentinel|transcript|OCR output/i);
    expect(result.warnings).toEqual(
      expect.arrayContaining([
        "Removed an unsafe or unsupported link URL.",
        "Removed executable markup, form controls, or event attributes.",
        "An image has no text alternative; any instructions or data within it are not transcribed or OCR-extracted.",
        "Embedded content is linked rather than embedded; consult the source for its full content.",
      ]),
    );
  });

  it.each(["homepage", "article"])(
    "preserves the shared extractor output for %s without a host-specific rewrite",
    (fixture) => {
      const observation = snapshot(fixture, fixture === "homepage" ? "/" : "/procedure-excerpt/");
      const before = scraper.extract(observation);
      expect(before).toEqual(shared.extract(observation));
      scraper.vetHomepage(observation);
      expect(scraper.extract(observation)).toEqual(before);
      expect(extract(observation).input.html).not.toMatch(
        /Header sentinel|Navigation sentinel|Byline sentinel|Footer sentinel|Sidebar sentinel|Unrelated entry sentinel|Share sentinel/i,
      );
    },
  );

  it("supports ordinary posts using the same strict container", () => {
    const observation = changed(snapshot("article", "/procedure-excerpt/"), ($) => {
      $("body").attr("class", "single single-post postid-309");
      $("#post-208").attr("class", "hentry post publish");
    });
    expect(extract(observation).input.upstreamId).toBe("309");
    expect(scraper.extract(observation)).toEqual(shared.extract(observation));
  });

  it("excludes publisher indexes and keeps archive bodies empty", () => {
    expect(scraper.extract(snapshot("index", "/updates/"))).toEqual({
      kind: "excluded",
      reason: "Publisher post index; individual entries are discovered separately",
    });
    const archive = changed(snapshot("index", "/category/updates/"), ($) => $("body").attr("class", "archive"));
    expect(extract(archive).markdown).toBe("");
  });

  it("does not fall back from an empty or unrecognized entry to generic main or unrelated entries", () => {
    const observation = snapshot("empty", "/empty/");
    expect(extract(observation).input.html).toBe("");
    expect(extract(observation).markdown).toBe("");
    const unrecognized = changed(observation, ($) => $("#content > .hentry").removeClass("hentry"));
    expect(() => scraper.extract(unrecognized)).toThrow("No recognized prose container");
  });

  it.each(["/wp-login.php", "/wp-json/", "/feed/", "/guide.pdf", "/?search=report"])(
    "honors shared page exclusions for %s",
    (pathname) => {
      expect(scraper.extract(snapshot("article", pathname)).kind).toBe("excluded");
    },
  );

  it.each(["requested_url", "url"] as const)("rejects cross-host %s observations", (field) => {
    expect(() => scraper.extract({ ...snapshot("article"), [field]: "https://hr.ubc.ca/" })).toThrow(
      "outside the exact HTTPS host scope",
    );
  });

  it("rejects cross-host canonical URLs", () => {
    expect(() => scraper.extract(homepage(($) => $("link[rel=canonical]").attr("href", "https://hr.ubc.ca/")))).toThrow(
      "outside the exact HTTPS host scope",
    );
  });

  it.each<Partial<Snapshot>>([
    { status: 403 },
    { status: 404 },
    { status: 503 },
    { headers: { "content-type": "application/json" } },
  ])("rejects incomplete or denied observations: %j", (change) => {
    expect(() => scraper.extract({ ...snapshot("article"), ...change })).toThrow(
      "A complete HTML observation is required",
    );
  });
});
