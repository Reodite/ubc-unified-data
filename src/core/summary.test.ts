import { describe, expect, it } from "vitest";
import type { CoverageReport } from "../coverage/vancouver.ts";
import { coverageSummary, hostsSummary, proseSummary, undergradSummary } from "./summary.ts";

describe("hostsSummary", () => {
  it("states documents, hosts and the category flag", () => {
    expect(hostsSummary({ hosts: 218, documents: 41283 }, true)).toContain(
      "41,283 documents across 218 categorized hosts.",
    );
    expect(hostsSummary({ hosts: 218, documents: 41283 }, false)).toContain("41,283 documents across 218 hosts.");
    expect(hostsSummary({ hosts: 1, documents: 1 }, true)).toContain("1 document across 1 categorized host.");
  });
});

describe("proseSummary", () => {
  it("lists each source with article, URL and unavailable counts", () => {
    const summary = proseSummary(
      {
        articles: 276,
        subcategories: [
          { subcategory: "workday", articles: 60, inventory_urls: 60, unavailable: 0 },
          { subcategory: "student-housing", articles: 216, inventory_urls: 695, unavailable: 2 },
        ],
      },
      { workday: "Workday", "student-housing": "Student housing" },
    );
    expect(summary).toContain("276 articles from 2 sources.");
    expect(summary).toContain("- Workday: 60 articles across 60 URLs, 0 unavailable");
    expect(summary).toContain("- Student housing: 216 articles across 695 URLs, 2 unavailable");
  });

  it("falls back to the subcategory key when the manifest has no title", () => {
    const summary = proseSummary({
      articles: 1,
      subcategories: [{ subcategory: "law", articles: 1, inventory_urls: 3, unavailable: 0 }],
    });
    expect(summary).toContain("- law: 1 article across 3 URLs, 0 unavailable");
  });

  it("rejects a result without subcategory rows", () => {
    expect(() => proseSummary({ articles: 0 })).toThrow("Summary expects subcategories rows");
  });
});

describe("undergradSummary", () => {
  it("states records, tables and groups, then lists each group", () => {
    const summary = undergradSummary({
      records: 2114,
      groups: [
        { group: "support", records: 1200, tables: 6 },
        { group: "housing", records: 914, tables: 4 },
      ],
    });
    expect(summary).toContain("2,114 records across 10 tables in 2 groups.");
    expect(summary).toContain("- Support: 1,200 records in 6 tables");
    expect(summary).toContain("- Housing: 914 records in 4 tables");
  });
});

describe("coverageSummary", () => {
  const report: CoverageReport = {
    units: [],
    programs: { total: 1300, withContent: 1290 },
    departments: { total: 50, withContent: 48 },
    graduatePrograms: { total: 950, withContent: 900 },
    pgmePrograms: { total: 130, withContent: 120 },
    pgmeFellowships: { total: 45, withContent: 40 },
    hosts: { registered: 702, withContent: 667, explained: 35, byReason: {} },
    studyLevels: [{ level: "undergraduate", records: 400, sources: ["a"] }],
    okanaganUrls: [],
    nonVancouverArticles: [],
    gaps: [],
  };

  it("states each coverage count and reports no gaps", () => {
    const summary = coverageSummary(report);
    expect(summary).toContain("- Programs: 1,290 of 1,300 have content.");
    expect(summary).toContain("- Hosts: 667 of 702 have content; 35 have documented explanations.");
    expect(summary).toContain("- Study levels: undergraduate 400.");
    expect(summary).toContain("No gaps.");
  });

  it("lists every gap when the report has any", () => {
    const summary = coverageSummary({ ...report, gaps: ["Missing program content: law"] });
    expect(summary).toContain("1 gap:");
    expect(summary).toContain("- Missing program content: law");
  });
});
