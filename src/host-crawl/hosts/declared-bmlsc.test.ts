import { readFileSync } from "node:fs";
import { load, type CheerioAPI } from "cheerio";
import MarkdownIt from "markdown-it";
import { describe, expect, it } from "vitest";
import { assertSafeMarkdown, toSafeMarkdown } from "../../prose/markdown.ts";
import type { Snapshot } from "../contracts.ts";
import { getHostScraper } from "../registry.ts";
import { defineWordpressHost } from "./scraper.ts";

const bmlscScraper = getHostScraper("bmlscpathology.med.ubc.ca");

const HOME = "https://bmlscpathology.med.ubc.ca/";
const CONTENT = "#content > .hentry > .entry-content";
const TRACK = "#student-stories .pura-col--text > .pura-track.pura-down";
const CARDS = `${TRACK} > figure.pura-qcard`;
const text = (value: string) => value.replace(/\s+/g, " ").trim();
const shared = defineWordpressHost({
  hostname: bmlscScraper.hostname,
  title: bmlscScraper.title,
  scope: bmlscScraper.scope,
  selectors: [CONTENT],
  officialHomepage: () => true,
});

function snapshot(fixture: string, pathname = "/"): Snapshot {
  const body = readFileSync(
    new URL(`../../../test/fixtures/host-scrapers/bmlscpathology.med.ubc.ca/${fixture}.html`, import.meta.url),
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
  const result = bmlscScraper.extract(observation);
  if (result.kind !== "document") throw new Error(`Unexpected exclusion: ${result.reason}`);
  return { input: result.input, ...toSafeMarkdown(result.input.html, result.input.url) };
}

function render(markdown: string) {
  return load(new MarkdownIt({ html: true }).render(markdown));
}

describe("bmlscScraper extraction", () => {
  it("retains every question and complete answer across all tabs in document order", () => {
    const observation = snapshot("homepage");
    const source = load(observation.body);
    const result = extract(observation);
    const $ = render(result.markdown);
    const prose = text($.text());
    expect(result.input).toMatchObject({
      title: "BMLSc learning and admissions",
      url: HOME,
      upstreamId: "133",
      sourceModifiedAt: null,
      retrievedAt: "2026-06-03T12:00:00Z",
    });
    const questions = source(".faq-question")
      .map((_, node) => text(source(node).text()))
      .get();
    const answers = source(".faq-answer-content")
      .map((_, node) => text(source(node).text()))
      .get();
    expect(questions).toHaveLength(11);
    expect(
      $("strong")
        .map((_, node) => text($(node).text()))
        .get(),
    ).toEqual(expect.arrayContaining(questions));
    let previous = -1;
    for (const [index, question] of questions.entries()) {
      const start = prose.indexOf(question);
      const answer = answers[index]!;
      expect(start).toBeGreaterThan(previous);
      expect(prose).toContain(answer);
      previous = prose.indexOf(answer);
      expect(previous).toBeGreaterThan(start);
    }
    for (const label of ["Program Overview", "Admissions & Applying", "Medical Laboratory Technology"])
      expect(prose).toContain(label);
    expect(result.markdown).not.toContain("sentinel");
    expect(() => assertSafeMarkdown(result.markdown)).not.toThrow();
  });

  it("retains collapsed and explicitly hidden answers instead of treating them as boilerplate", () => {
    const observation = homepage(($) => {
      $(".faq-panel:not(.is-active)").attr("hidden", "").attr("aria-hidden", "true");
      $(".faq-answer-content").attr("style", "display:none");
    });
    expect(bmlscScraper.vetHomepage(observation).accepted).toBe(true);
    expect(extract(observation).markdown).toBe(extract(snapshot("homepage")).markdown);
  });

  it("preserves stated dates and apparent prerequisite/GPA inconsistencies without editorial repair", () => {
    const prose = text(render(extract(snapshot("homepage")).markdown).text());
    for (const statement of [
      "Fall 2027 applications open October 2026 · deadline Jan 15, 2027",
      "Applications for Fall 2027 open early October 2026.",
      "all courses listed as entrance requirements must be finished before you enter the program",
      "you’ll take it in term one of Year 3",
      "Entrance requirements: prerequisites and GPA requirements.",
      "There’s no minimum GPA requirement",
      "The minimum accepted GPA shifts each year with the applicant pool.",
      "Applicants are contacted in early to mid-May.",
    ])
      expect(prose).toContain(statement);
    expect(prose).not.toMatch(/except CHEM|outdated|contradictory|clarification|corrected/i);
  });

  it("removes exact carousel clones and pause UI while preserving the first quote cards byte-for-byte", () => {
    const observation = snapshot("homepage");
    const original = shared.extract(observation);
    if (original.kind !== "document") throw new Error("Expected shared document");
    const expected = load(original.input.html, {}, false);
    expect(expected(CARDS).length).toBe(16);
    const first = expected(CARDS)
      .slice(0, 8)
      .map((_, card) => expected.html(card))
      .get();
    expected(CARDS).slice(8).remove();
    expected(".pura-shot").slice(1).remove();
    expected("#puraPause").remove();
    const result = bmlscScraper.extract(observation);
    expect(result).toEqual({ ...original, input: { ...original.input, html: expected.root().html() } });
    const actual = load(extract(observation).input.html, {}, false);
    expect(
      actual(CARDS)
        .map((_, card) => actual.html(card))
        .get(),
    ).toEqual(first);
    expect(actual(".pura-shot").length).toBe(1);
    expect(actual(".faq-answer-content").length).toBe(11);
    const prose = text(render(extract(observation).markdown).text());
    for (const letter of "ABCDEFGH") expect(prose.split(`— Learner ${letter}`)).toHaveLength(2);
    expect(bmlscScraper.extract(observation)).toEqual(result);
    bmlscScraper.vetHomepage(observation);
    expect(bmlscScraper.extract(observation)).toEqual(result);
  });

  it("does not merge different quotes, attributions, linked destinations or cards outside the declared track", () => {
    const observation = homepage(($) => {
      const first = $(CARDS).first();
      const changedQuote = first.clone();
      changedQuote.find("blockquote").append(" I also studied microscopy.");
      const changedAuthor = first.clone();
      changedAuthor.find("figcaption").text("— Different learner");
      const linked = first.clone();
      linked.find("blockquote").wrapInner('<a href="/story-one/">');
      const otherLink = linked.clone();
      otherLink.find("a").attr("href", "/story-two/");
      $(TRACK).append(changedQuote, changedAuthor, linked, otherLink);
      $(CONTENT).append(first.clone(), first.clone());
      $(".faq-grid").first().append($(".faq-item").first().clone());
    });
    const $ = load(extract(observation).input.html);
    expect($(CARDS).length).toBe(12);
    expect($(".entry-content > figure.pura-qcard").length).toBe(2);
    expect($(".faq-answer-content").length).toBe(12);
    expect($(CARDS).find('a[href="/story-one/"]').length).toBe(1);
    expect($(CARDS).find('a[href="/story-two/"]').length).toBe(1);
  });

  it.each(["id", "track"])("does not deduplicate lookalike carousels with a different %s wrapper", (part) => {
    const observation = homepage(($) => {
      if (part === "id") $("#student-stories").attr("id", "unrelated-stories");
      else $(TRACK).removeClass("pura-down");
    });
    const original = shared.extract(observation);
    if (original.kind !== "document") throw new Error("Expected shared document");
    const source = load(original.input.html);
    const actual = load(extract(observation).input.html);
    expect(
      actual("figure.pura-qcard")
        .map((_, node) => actual.html(node))
        .get(),
    ).toEqual(
      source("figure.pura-qcard")
        .map((_, node) => source.html(node))
        .get(),
    );
    expect(actual("figure.pura-qcard").length).toBe(16);
  });

  it("extracts article metadata, lists, tables and collapsed questions through shared parsing", () => {
    const result = extract(snapshot("article", "/laboratory-study/"));
    expect(result.input).toMatchObject({
      title: "Planning laboratory study",
      url: `${HOME}laboratory-study/`,
      upstreamId: "208",
      sourceModifiedAt: "2025-11-06T10:00:00Z",
      retrievedAt: "2026-06-03T12:00:00Z",
    });
    expect(result.markdown).toContain("## Check the timetable");
    expect(result.markdown).toContain("**What should I check?**");
    const $ = render(result.markdown);
    expect($("ol li").first().text()).toBe("Record required laboratory sessions.");
    expect($.text()).toContain("Check scheduled sessions before selecting additional courses.");
    expect(text($("blockquote").text())).toBe("Keep the source's stated course sequence.");
    expect(
      $("table th")
        .map((_, node) => $(node).text())
        .get(),
    ).toEqual(["Year", "Guidance"]);
    expect(result.markdown).not.toMatch(/sentinel|^# Planning laboratory study/m);
    expect(result.input.html).not.toMatch(/Navigation sentinel|Byline sentinel|Footer sentinel|Sidebar sentinel/i);
    expect(bmlscScraper.extract(snapshot("article", "/laboratory-study/"))).toEqual(
      shared.extract(snapshot("article", "/laboratory-study/")),
    );
  });

  it("uses safe Markdown and links media with warnings, without embedded HTML or invented transcripts", () => {
    const result = extract(snapshot("article", "/laboratory-study/"));
    expect(() => assertSafeMarkdown(result.markdown)).not.toThrow();
    expect(result.links).toEqual(
      expect.arrayContaining([
        { text: "Course requirements", url: `${HOME}requirements/#courses` },
        { text: "Email the program", url: "mailto:bmlsc@example.org" },
        { text: "Call the office", url: "tel:+16045550123" },
        { text: "Department of Pathology", url: "https://pathology.ubc.ca/" },
        { text: "Teaching workbench", url: `${HOME}files/workbench.png` },
        { text: "Image", url: `${HOME}files/diagram.png` },
        { text: "Embedded content: Laboratory tour", url: "https://media.example.org/laboratory-tour" },
      ]),
    );
    const $ = render(result.markdown);
    expect($("script,form,input,iframe,img,button,[onclick]").length).toBe(0);
    for (const label of [
      "Unsafe script destination",
      "Unsafe data destination",
      "Credentialed destination",
      "Keep this explanation without its event handler.",
    ])
      expect($.text()).toContain(label);
    expect(result.links.some(({ url }) => /javascript:|data:|secret|user:/.test(url))).toBe(false);
    expect(result.markdown).not.toContain("![");
    expect(result.warnings).toEqual(
      expect.arrayContaining([
        "Removed an unsafe or unsupported link URL.",
        "Removed executable markup, form controls, or event attributes.",
        "An image has no text alternative; any instructions or data within it are not transcribed or OCR-extracted.",
        "Embedded content is linked rather than embedded; consult the source for its full content.",
      ]),
    );
  });

  it("supports ordinary posts through the same strict content boundary", () => {
    const observation = changed(snapshot("article", "/laboratory-study/"), ($) => {
      $("body").attr("class", "single single-post postid-309");
      $("#post-208").attr("class", "hentry post publish");
    });
    expect(extract(observation).input.upstreamId).toBe("309");
    expect(extract(observation).markdown).toContain("## Check the timetable");
  });

  it("excludes post indexes and leaves archive content empty", () => {
    expect(bmlscScraper.extract(snapshot("index", "/updates/"))).toEqual({
      kind: "excluded",
      reason: "Publisher post index; individual entries are discovered separately",
    });
    const archive = changed(snapshot("index", "/category/news/"), ($) => $("body").attr("class", "archive"));
    expect(extract(archive).markdown).toBe("");
  });

  it("keeps empty entries empty without borrowing generic main or unrelated content", () => {
    const result = extract(snapshot("empty", "/empty/"));
    expect(result.input.html).toBe("");
    expect(result.markdown).toBe("");
    const unrecognized = changed(snapshot("empty", "/empty/"), ($) => $("#content > .hentry").removeClass("hentry"));
    expect(() => bmlscScraper.extract(unrecognized)).toThrow("No recognized prose container");
  });

  it.each(["/wp-login.php", "/wp-json/", "/feed/", "/guide.pdf", "/?search=chem"])(
    "honors shared exclusions for %s",
    (pathname) => {
      expect(bmlscScraper.extract(snapshot("article", pathname)).kind).toBe("excluded");
    },
  );

  it("rejects cross-host canonicals", () => {
    expect(() =>
      bmlscScraper.extract(homepage(($) => $("link[rel=canonical]").attr("href", "https://pathology.ubc.ca/"))),
    ).toThrow("outside the exact HTTPS host scope");
  });
});
