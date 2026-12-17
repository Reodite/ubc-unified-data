import { describe, expect, it } from "vitest";
import type { CoverageReport } from "../coverage/vancouver.ts";
import { coverageSummary, factsSummary } from "./summary.ts";

function baseReport(overrides: Partial<CoverageReport> = {}): CoverageReport {
  return {
    units: [],
    programs: { total: 0, withContent: 0 },
    departments: { total: 0, withContent: 0 },
    graduatePrograms: { total: 0, withContent: 0 },
    pgmePrograms: { total: 0, withContent: 0 },
    pgmeFellowships: { total: 0, withContent: 0 },
    hosts: { registered: 0, withContent: 0, explained: 0, byReason: {} },
    studyLevels: [],
    okanaganUrls: [],
    nonVancouverArticles: [],
    gaps: [],
    ...overrides,
  } as CoverageReport;
}

describe("coverageSummary", () => {
  it("renders counts and a no-gaps message", () => {
    const summary = coverageSummary(
      baseReport({
        programs: { total: 10, withContent: 8 },
        departments: { total: 20, withContent: 15 },
        hosts: { registered: 3, withContent: 2, explained: 1, byReason: {} },
      }),
    );
    expect(summary).toContain("Programs: 8 of 10 have content.");
    expect(summary).toContain("Departments: 15 of 20 have content.");
    expect(summary).toContain("Hosts: 2 of 3 have content; 1 have documented explanations.");
    expect(summary).toContain("No gaps.");
  });

  it("lists coverage gaps", () => {
    const summary = coverageSummary(baseReport({ gaps: ["A missing program"] }));
    expect(summary).toContain("1 gap:");
    expect(summary).toContain("- A missing program");
  });
});

describe("factsSummary", () => {
  it("renders fact and table totals per group", () => {
    const summary = factsSummary({
      records: 3,
      groups: [
        { group: "support", tables: 1, records: 2 },
        { group: "housing", tables: 1, records: 1 },
      ],
    });
    expect(summary).toContain("3 records across 2 tables in 2 groups.");
    expect(summary).toContain("- Support: 2 records in 1 table");
  });
});
