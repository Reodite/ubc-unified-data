import { describe, expect, it } from "vitest";
import { LIVE_HOST_SOURCES } from "./hosts.ts";
import { articleLinks, extractArticle, needsRenderedHtml } from "./html.ts";
import { makeArticle } from "./model.ts";
import { pathSectionScope, publicPageScope } from "./scope.ts";

const source = LIVE_HOST_SOURCES.find((item) => item.host === "sciencecoop.ubc.ca")!;
function response(body: string) {
  return {
    body,
    url: "https://sciencecoop.ubc.ca/students",
    requested_url: "https://sciencecoop.ubc.ca/students",
    status: 200,
    headers: {},
    retrieved_at: "2026-09-11T00:00:00Z",
  };
}

describe("whole article extraction", () => {
  it("preserves landing-page guidance outside the Drupal body field", () => {
    const input = extractArticle(
      response(
        `<html><head><title>Student guide | UBC</title></head><body><header>Global chrome</header><div id="unit-content"><main><nav>Site menu</nav><h1>Student guide</h1><article><p>Initial guidance.</p></article><section id="prefooter-content"><h2>During your work term</h2><p>Retain this additional requirement.</p></section></main></div><footer>Global legal footer</footer></body></html>`,
      ),
      source,
    );
    const article = makeArticle(source, input)!;
    expect(article.content_markdown).toContain("Retain this additional requirement");
    expect(article.content_markdown).toContain("During your work term");
    expect(article.content_markdown).not.toMatch(/Global chrome|Site menu|Global legal footer/);
  });

  it("keeps prose from a table-layout page that has no content container", () => {
    const body = "The institute studies the structure of the continental crust. ".repeat(10);
    const input = extractArticle(
      response(
        `<html><head><title>Lithoprobe</title></head><body><table><tr><td class=header>Menu</td></tr><tr><td><h1>Lithoprobe</h1><p>${body}</p></td></tr><tr><td class=footer>Copyright</td></tr></table></body></html>`,
      ),
      source,
    );
    const article = makeArticle(source, input)!;
    expect(article.content_markdown).toContain("continental crust");
    expect(article.content_markdown).not.toContain("Copyright");
    expect(article.warnings.join(" ")).toContain("no semantic content container");
  });

  it("extracts a Weebly site body from its own content container", () => {
    const input = extractArticle(
      {
        ...response(
          `<html><head><title>Altshuler Lab - Home</title></head><body><div id="wsite-nav">Menu</div><div id="wsite-content"><h1>Altshuler Lab</h1><p>Research on avian flight.</p></div></body></html>`,
        ),
        url: "https://altshuler.zoology.ubc.ca/",
        requested_url: "https://altshuler.zoology.ubc.ca/",
      },
      { ...source, selectors: undefined },
    );
    const article = makeArticle(source, input)!;
    expect(article.title).toBe("Altshuler Lab");
    expect(article.content_markdown).toContain("Research on avian flight");
    expect(article.content_markdown).not.toContain("Menu");
  });

  it("uses the article heading rather than a hidden search heading ahead of it", () => {
    const input = extractArticle(
      response(
        `<html><head><title>Walking tour | Belkin</title></head><body><div class="collections-search"><h1>Search Results</h1></div><main><h1>Walking tour</h1><p>House posts guide.</p></main></body></html>`,
      ),
      source,
    );
    expect(input.title).toBe("Walking tour");
    expect(makeArticle(source, input)!.content_markdown).toContain("House posts guide");
  });

  it("preserves supporting fields and every collapsed FAQ answer", () => {
    const panels = Array.from(
      { length: 13 },
      (_, index) =>
        `<section><h3>Question ${index}</h3><div hidden aria-hidden="true"><p>Answer ${index} remains available.</p></div></section>`,
    ).join("");
    const input = extractArticle(
      response(
        `<title>Questions</title><div id="unit-content"><main><h1>Questions</h1><div class="field--name-body">${panels}</div><div class="field--name-field-page-supporting-content"><p>Final eligibility condition.</p></div></main></div>`,
      ),
      source,
    );
    const article = makeArticle(source, input)!;
    for (let index = 0; index < 13; index++)
      expect(article.content_markdown).toContain(`Answer ${index} remains available`);
    expect(article.content_markdown).toContain("Final eligibility condition");
  });

  it("extracts all myBCom text panes rather than only the initial body", () => {
    const sauder = LIVE_HOST_SOURCES.find((item) => item.host === "mybcom.sauder.ubc.ca")!;
    const input = extractArticle(
      {
        ...response(
          `<title>Registration</title><h1>Registration</h1><section class="main-content"><div class="panel-content"><div class="field-name-body"><p>Introduction.</p></div><div class="pane-bundle-text"><p>Registration exceptions.</p></div><div class="pane-bundle-text"><p>Fee qualifications.</p></div></div></section>`,
        ),
        url: "https://mybcom.sauder.ubc.ca/registration",
      },
      sauder,
    );
    expect(input.html).toContain("Registration exceptions");
    expect(input.html).toContain("Fee qualifications");
  });

  it("uses the document title when the heading contains only an image", () => {
    const input = extractArticle(
      response(
        '<title>About the retreat | Loon Lake</title><main><h1><img src="/logo.png" alt="Loon Lake"></h1><p>Retreat guidance.</p></main>',
      ),
      source,
    );
    expect(input.title).toBe("About the retreat");
    expect(input.warnings).toEqual([]);
  });

  it("uses a Drupal region content container when the page has no article element", () => {
    const input = extractArticle(
      response(
        '<title>Admissions | UBC Chemistry</title><div class="region-content"><div class="panel-pane"><p>Admission requirements apply.</p></div></div>',
      ),
      source,
    );
    expect(input.html).toContain("Admission requirements apply");
    expect(input.title).toBe("Admissions");
  });

  it("derives a title when the page has prose but no heading", () => {
    const input = extractArticle(
      {
        ...response("<title></title><main><h1></h1><p>Planted hedgerows reduce wind erosion.</p></main>"),
        url: "https://sciencecoop.ubc.ca/projects/planted-hedgerow1",
      },
      source,
    );
    expect(input.title).toBe("planted hedgerow1");
    expect(input.warnings).toContain("Title derived from the source URL; the page exposes no usable title.");
  });

  it("rejects access interstitials and soft error pages", () => {
    expect(() => extractArticle(response("<title>Just a moment</title><main>Checking browser</main>"), source)).toThrow(
      "interstitial",
    );
    expect(() => extractArticle(response("<title>Page not found</title><main>Missing</main>"), source)).toThrow(
      "interstitial",
    );
  });

  it("excludes student-listing records exposed at non-descriptive URLs", () => {
    expect(() =>
      extractArticle(
        response(
          '<title>Listing</title><div id="primary-content"><article class="node--view-mode-full node--type-student-listing">Individual listing</article></div>',
        ),
        source,
      ),
    ).toThrow("student listing");
  });

  it("recognizes an empty body without importing bylines and comment forms", () => {
    const commons = LIVE_HOST_SOURCES.find((item) => item.host === "learningcommons.ubc.ca")!;
    const input = extractArticle(
      {
        ...response(
          '<title>Toolkit</title><div id="content"><h1>Toolkit</h1><p>By an author</p><div class="entry-content"></div><form>Leave a comment</form></div>',
        ),
        url: "https://learningcommons.ubc.ca/toolkit/",
      },
      commons,
    );
    expect(makeArticle(commons, input)).toBeNull();
  });

  it("preserves admissions campaign page-builder sections", () => {
    const admissions = { ...source, host: "you.ubc.ca", selectors: ["#container"] };
    const input = extractArticle(
      {
        ...response(
          '<title>Admissions</title><div id="container"><h1>Admissions</h1><div class="notice-header"><p>Application context.</p></div><div class="pagebuilder"><section><h2>Requirements</h2><p>Keep every condition.</p></section></div></div>',
        ),
        url: "https://you.ubc.ca/guide/",
      },
      admissions,
    );
    const article = makeArticle(admissions, input)!;
    expect(article.content_markdown).toContain("Application context");
    expect(article.content_markdown).toContain("Keep every condition");
  });

  it("keeps listing pagination only when the source opts in", () => {
    const html = (page: number) =>
      `<title>Programs</title><link rel="canonical" href="https://grad.ubc.ca/programs"><div class="region-content"><h1>Programs</h1><p>Listing ${page}.</p></div>`;
    const paged = { ...source, preservePage: ["/programs"] };
    const first = extractArticle(
      {
        ...response(html(1)),
        url: "https://grad.ubc.ca/programs?page=1",
        requested_url: "https://grad.ubc.ca/programs?page=1",
      },
      paged,
    );
    expect(first.url).toBe("https://grad.ubc.ca/programs?page=1");
    const zero = extractArticle(
      {
        ...response(html(0)),
        url: "https://grad.ubc.ca/programs?page=0",
        requested_url: "https://grad.ubc.ca/programs?page=0",
      },
      paged,
    );
    expect(zero.url).toBe("https://grad.ubc.ca/programs");
    const plain = extractArticle(
      {
        ...response(html(1)),
        url: "https://grad.ubc.ca/programs?page=1",
        requested_url: "https://grad.ubc.ca/programs?page=1",
      },
      source,
    );
    expect(plain.url).toBe("https://grad.ubc.ca/programs");
  });

  it("recognizes empty and unrendered shortcode bodies", () => {
    expect(needsRenderedHtml("")).toBe(true);
    expect(needsRenderedHtml("[vc_row][vc_column_text]Instructions[/vc_column_text][/vc_row]")).toBe(true);
    expect(needsRenderedHtml("<p>Complete instructions.</p>")).toBe(false);
  });

  it("follows only article links without arbitrary searches, assets or authentication", () => {
    const links = articleLinks(
      `<a href="/students/guide#steps">Guide</a><a href="/students/guide?utm_source=test">Tracked alias</a><a href="/students/guide?search=private">Search</a><a href="/students/guide.pdf">PDF</a><a href="https://outside.example/">External</a><a href="/user/login">Log in</a><a href="javascript:alert(1)">Script</a>`,
      source,
      "https://sciencecoop.ubc.ca/students",
    );
    expect(links).toEqual(["https://sciencecoop.ubc.ca/students/guide"]);
  });
});

describe("public prose scope", () => {
  it("retains faculty, graduate and cross-campus public prose", () => {
    expect(
      publicPageScope("https://workday.students.ubc.ca/degree-planning/applying-to-graduate/", "Applying to graduate"),
    ).toBeNull();
    expect(publicPageScope("https://science.ubc.ca/graduate-students/awards", "Graduate students")).toBeNull();
    expect(publicPageScope("https://goglobal.ubc.ca/go-global/faculty-staff-resources/help")).toBeNull();
  });

  it("excludes Okanagan paths and titles on Vancouver-wide hosts", () => {
    expect(publicPageScope("https://you.ubc.ca/programs/biology-okanagan/")).toContain("Okanagan");
    expect(publicPageScope("https://apsc.ubc.ca/news/2025/ubco-design-program")).toContain("Okanagan");
    expect(publicPageScope("https://news.ubc.ca/2025/campus/story/", "UBC Okanagan students win award")).toContain(
      "Okanagan",
    );
    expect(publicPageScope("https://news.ubc.ca/2025/campus/story/", "Vancouver story")).toBeNull();
  });

  it("excludes Okanagan stories from the alumni magazine", () => {
    const magazine = LIVE_HOST_SOURCES.find((source) => source.host === "magazine.alumni.ubc.ca")!;
    expect(magazine.scope("https://magazine.alumni.ubc.ca/2025/campus/ubc-okanagan-growth", "Campus growth")).toContain(
      "Okanagan",
    );
    expect(
      magazine.scope("https://magazine.alumni.ubc.ca/podcasts/20-years-ubc-okanagan", "From Here Forward"),
    ).toContain("Okanagan");
    expect(
      magazine.scope("https://magazine.alumni.ubc.ca/2025/campus/ubc-vancouver-story", "A Vancouver story"),
    ).toBeNull();
  });

  it("excludes access routes, record pages, attachments and interstitials", () => {
    expect(publicPageScope("https://science.ubc.ca/user/login")).toContain("Authentication");
    expect(publicPageScope("https://science.ubc.ca/search?q=awards")).toContain("Authentication");
    expect(publicPageScope("https://science.ubc.ca/events/seminar/")).toContain("Individual profile");
    expect(publicPageScope("https://pharmsci.ubc.ca/taxonomy/term/136/feed")).toContain("taxonomy");
    expect(publicPageScope("https://science.ubc.ca/files/guide.pdf")).toContain("attachment");
    expect(publicPageScope("https://www.cs.ubc.ca/~tmm/talks/honours04/slides.key")).toContain("attachment");
    expect(publicPageScope("https://www.cs.ubc.ca/~tmm/talks/honours04/slides.ps")).toContain("attachment");
    expect(publicPageScope("https://www.cs.ubc.ca/sites/default/files/tr/2003/TR-2003-16.ps.gz_0.saveme")).toContain(
      "attachment",
    );
    expect(publicPageScope("https://www.cs.ubc.ca/labs/imager/tr/2007/Rempel_Ldr2Hdr/dyrham_final.pfm")).toContain(
      "attachment",
    );
    expect(
      publicPageScope("https://www.cs.ubc.ca/~tmm/courses/journ16/labs/lab2/Assignment2_Superstore.twb"),
    ).toContain("attachment");
    expect(publicPageScope("https://www.eoas.ubc.ca/courses/data/wrfout_vapor.nc")).toContain("attachment");
    expect(publicPageScope("https://www.cs.ubc.ca/~hutter/research/mpe/instances/grid.tar")).toContain("attachment");
    expect(publicPageScope("https://www.cs.ubc.ca/~fwood/teaching/W4240/Lectures/em.pencast")).toContain("attachment");
    expect(publicPageScope("https://science.ubc.ca/guide/", "Page not found")).toContain("interstitial");
    expect(publicPageScope("https://www.med.ubc.ca/news/cardiac-arrest\u200b/")).toContain("invisible");
    expect(publicPageScope("https://news.ok.ubc.ca/2021/01/27/ubco-launches-new-program/")).toContain("Okanagan");
    expect(publicPageScope("https://library.ok.ubc.ca/")).toContain("Okanagan");
    expect(publicPageScope("https://lddi.educ.ubc.ca/calendar/category/workshops/")).toContain("calendar");
    expect(publicPageScope("https://lddi.educ.ubc.ca/calendar/2022-01-01/")).toContain("calendar");
    expect(publicPageScope("https://lddi.educ.ubc.ca/innovation/")).toBeNull();
    expect(publicPageScope("https://www.cs.ubc.ca/news-events/calendar/week/202740/")).toContain("calendar");
    expect(publicPageScope("https://www.cs.ubc.ca/news-events/")).toBeNull();
  });

  it("keeps a section-scoped source inside its declared top-level sections", () => {
    const scope = pathSectionScope(["programs", "admissions"], "Outside the program collection.");
    expect(scope("https://example.ubc.ca/programs/biology/")).toBeNull();
    expect(scope("https://example.ubc.ca/admissions/requirements/")).toBeNull();
    expect(scope("https://example.ubc.ca/news/story/")).toBe("Outside the program collection.");
    expect(scope("https://example.ubc.ca/programs/files/guide.pdf")).toContain("attachment");
  });

  it("keeps named root pages on flat sites", () => {
    const scope = pathSectionScope(["about"], "Outside the collection.", ["bachelor-of-music"]);
    expect(scope("https://example.ubc.ca/bachelor-of-music")).toBeNull();
    expect(scope("https://example.ubc.ca/about/faculty/")).toBeNull();
    expect(scope("https://example.ubc.ca/unrelated-page")).toBe("Outside the collection.");
    expect(scope("https://example.ubc.ca/bachelor-of-music/extra/")).toBe("Outside the collection.");
  });
});
