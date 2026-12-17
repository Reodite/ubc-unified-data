import { describe, expect, it } from "vitest";
import {
  coverageReport,
  isOfficialUbcHost,
  isOkanaganHost,
  nonVancouverReason,
  type CoverageInputs,
  type CoverageRecord,
} from "./vancouver.ts";

function term(name: string, alias: string, campus = "vancouver") {
  return { name, alias, campus };
}

function program(overrides: CoverageRecord = {}): CoverageRecord {
  const defaults: CoverageRecord = {
    title: "Bachelor of Arts",
    url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/faculty-arts/bachelor-arts",
    alias: "/faculties-colleges-and-schools/faculty-arts/bachelor-arts",
    level: "undergraduate",
    kind: "degree_overview",
    faculty: "Faculty of Arts",
    text: "Program requirements in Physics and Astronomy.",
  };
  const merged = { ...defaults, ...overrides };
  if (overrides.url && !overrides.alias) merged.alias = new URL(overrides.url).pathname;
  return merged;
}

function inputs(overrides: Partial<CoverageInputs> = {}): CoverageInputs {
  return {
    faculties: [
      term("Faculty of Arts", "/faculty/faculty-arts"),
      term("Peter A. Allard School of Law", "/faculty/law"),
    ],
    schools: [term("School of Music", "/school/school-music")],
    departments: [term("Physics and Astronomy", "/department/physics-and-astronomy")],
    programs: [
      program(),
      program({
        title: "Bachelor of Music",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/school-music/bachelor-music",
        faculty: "School of Music",
      }),
      program({
        title: "Master of Science",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/faculty-arts/master-science",
        level: "masters",
      }),
      program({
        title: "Doctor of Medicine",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/faculty-arts/doctor-medicine",
        level: "doctoral",
      }),
      program({
        title: "Diploma in Music Performance",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/school-music/diploma-music",
        level: "certificate",
        faculty: "School of Music",
      }),
      program({
        title: "Undergraduate Certificate in Arts",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/faculty-arts/certificate-arts",
        level: "certificate",
      }),
      program({
        title: "Co-operative Education Program",
        url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/faculty-arts/coop",
        kind: "coop",
      }),
    ],
    pages: [],
    courses: [],
    subjects: [],
    prose: [
      { host: "allard.ubc.ca", articles: 5 },
      { host: "postdocs.ubc.ca", articles: 1 },
      { host: "extendedlearning.ubc.ca", articles: 3 },
      { host: "you.ubc.ca", articles: 12 },
      { host: "www.grad.ubc.ca", articles: 20 },
      { host: "postgrad.med.ubc.ca", articles: 5 },
      { host: "emresidency.med.ubc.ca", articles: 2 },
      { host: "goglobal.ubc.ca", articles: 5 },
      { host: "www.sauder.ubc.ca", articles: 4 },
      { host: "www.med.ubc.ca", articles: 4 },
      { host: "www.dentistry.ubc.ca", articles: 4 },
      { host: "educ.ubc.ca", articles: 4 },
      { host: "coop.ubc.ca", articles: 4 },
      { host: "sciencecoop.ubc.ca", articles: 4 },
      { host: "wpl.ubc.ca", articles: 4 },
      { host: "opl.educ.ubc.ca", articles: 4 },
      { host: "coop.apsc.ubc.ca", articles: 4 },
      { host: "irshdc.ubc.ca", articles: 4 },
      { host: "writing.library.ubc.ca", articles: 4 },
    ],
    hosts: [],
    hostExplanations: {},
    articleRefs: [],
    graduatePrograms: [
      {
        url: "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/master-of-arts-anthropology",
        hasContent: true,
        linked: true,
      },
    ],
    graduateDirectoryPages: [
      { url: "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs", hasContent: true },
    ],
    pgmePrograms: [
      {
        name: "Anesthesiology",
        url: "https://apt.med.ubc.ca/anesthesiology-residency-program/",
        article: "https://apt.med.ubc.ca/education/residents/anesthesiology-residency-program/",
        hasContent: true,
      },
    ],
    pgmeAfcPrograms: [
      {
        name: "Sleep Disorder Medicine",
        url: "https://respiratory.med.ubc.ca/training/sleep-fellowship-program/",
        article: "https://respiratory.med.ubc.ca/training/sleep-fellowship-program/",
        hasContent: true,
      },
    ],
    ...overrides,
  };
}

describe("Vancouver coverage report", () => {
  it("accepts a complete crawled surface with no gaps", () => {
    const report = coverageReport(inputs());
    expect(report.gaps).toEqual([]);
    expect(report.programs).toEqual({ total: 7, withContent: 7 });
    expect(report.departments).toEqual({ total: 1, withContent: 1 });
    expect(report.units.map((unit) => unit.name)).toEqual([
      "Faculty of Arts",
      "Peter A. Allard School of Law",
      "School of Music",
    ]);
    expect(report.studyLevels.map((level) => level.level)).toEqual([
      "undergraduate",
      "graduate",
      "professional",
      "diploma",
      "certificate",
      "co-op",
      "postdoctoral",
      "continuing",
      "residency",
      "exchange",
    ]);
  });

  it("reports a faculty with neither calendar programs nor prose", () => {
    const report = coverageReport(
      inputs({
        faculties: [...inputs().faculties, term("Vantage College", "/faculty/vantage-college")],
      }),
    );
    expect(report.gaps).toContain("Unit Vantage College names a missing prose source: vantagecollege.ubc.ca");
    expect(report.gaps).toContain("Unit Vantage College has no crawled content");
  });

  it("reports a mapped prose source with no articles", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      prose: base.prose.map((source) => (source.host === "allard.ubc.ca" ? { ...source, articles: 0 } : source)),
    });
    expect(report.gaps).toContain("Unit Peter A. Allard School of Law has no crawled content");
  });

  it("reports a program without crawled body text", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      programs: base.programs.map((entry) =>
        entry.title === "Bachelor of Music" ? { ...entry, text: "", body: "<p></p>" } : entry,
      ),
    });
    expect(report.gaps).toContain(
      "Program has no crawled body: https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/school-music/bachelor-music",
    );
    expect(report.programs).toEqual({ total: 7, withContent: 6 });
  });

  it("reports a program that is not attributed to a calendar unit", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      programs: [
        ...base.programs,
        program({ title: "Unattributed", faculty: "", url: "https://vancouver.calendar.ubc.ca/unattributed" }),
      ],
    });
    expect(report.gaps).toContain("Program has no unit attribution: https://vancouver.calendar.ubc.ca/unattributed");
  });

  it("attributes a renamed program path to its taxonomy unit", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      schools: [...base.schools, term("School of Nursing", "/school/school-nursing")],
      programs: [
        ...base.programs,
        program({
          title: "Bachelor of Science in Nursing",
          url: "https://vancouver.calendar.ubc.ca/faculties-colleges-and-schools/macisaac-school-nursing/bachelor-science-nursing",
          alias: "/faculties-colleges-and-schools/macisaac-school-nursing/bachelor-science-nursing",
          faculty: "The MacIsaac School of Nursing",
        }),
      ],
    });
    expect(report.gaps).toEqual([]);
    expect(report.units).toContainEqual({ name: "School of Nursing", programs: 1, proseArticles: 0 });
  });

  it("reports a duplicate program URL", () => {
    const base = inputs();
    const first = base.programs[0]!;
    const report = coverageReport({
      ...base,
      programs: [...base.programs, program({ title: first.title ?? "", url: first.url ?? "" })],
    });
    expect(report.gaps).toContain(`Duplicate program URL: ${first.url}`);
  });

  it("reports a department no crawled calendar record references", () => {
    const report = coverageReport(
      inputs({
        departments: [
          term("Physics and Astronomy", "/department/physics-and-astronomy"),
          term("Smart Grid", "/department/smart-grid"),
        ],
      }),
    );
    expect(report.departments).toEqual({ total: 2, withContent: 1 });
    expect(report.gaps).toContain("Department is not referenced by crawled calendar content: Smart Grid");
  });

  it("reports a study level with no crawled content", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      programs: base.programs.filter((entry) => entry.title !== "Doctor of Medicine"),
    });
    expect(report.gaps).toContain("Study level professional has no crawled content");
  });

  it("reports an official level source with no articles", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      prose: base.prose.map((source) => (source.host === "you.ubc.ca" ? { ...source, articles: 0 } : source)),
    });
    expect(report.gaps).toContain("Study level undergraduate source has no articles: you.ubc.ca");
  });

  it("reports a study level that names a missing source", () => {
    const base = inputs();
    const report = coverageReport({ ...base, prose: base.prose.filter((source) => source.host !== "postdocs.ubc.ca") });
    expect(report.gaps).toContain("Study level postdoctoral names a missing prose source: postdocs.ubc.ca");
    expect(report.gaps).toContain("Study level postdoctoral has no crawled content");
  });

  it("reports an Okanagan prose source", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      prose: [...base.prose, { host: "ihlcdp.ok.ubc.ca", articles: 4 }],
    });
    expect(report.gaps).toContain("Okanagan prose source admitted: ihlcdp.ok.ubc.ca");
    expect(report.okanaganUrls).toEqual(["ihlcdp.ok.ubc.ca"]);
  });

  it("rejects non-Vancouver calendar pages and terms", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      schools: [...base.schools, term("Okanagan School", "/school/okanagan", "okanagan")],
      programs: [
        ...base.programs,
        program({ url: "https://okanagan.calendar.ubc.ca/program", faculty: "School of Music" }),
      ],
    });
    expect(report.gaps).toContain("Calendar term is not Vancouver: Okanagan School");
    expect(report.gaps).toContain("Okanagan program URL admitted: https://okanagan.calendar.ubc.ca/program");
  });

  it("rejects Okanagan articles admitted through a Vancouver-wide feed", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      articleRefs: [
        { source: "news", url: "https://news.ubc.ca/2025/ubco-research/", title: "Research update" },
        { source: "news", url: "https://news.ubc.ca/2025/campus/ubc-okanagan-growth/", title: "Campus growth" },
        { source: "news", url: "https://news.ubc.ca/2025/campus/story/", title: "UBC Okanagan students win award" },
        { source: "news", url: "https://news.ubc.ca/2025/campus/story/", title: "Vancouver story", campus: "okanagan" },
        { source: "news", url: "https://example.com/story/", title: "Vancouver story" },
      ],
    });
    expect(report.nonVancouverArticles).toHaveLength(5);
    for (const gap of report.nonVancouverArticles)
      expect(report.gaps).toContain(`Non-Vancouver article admitted: ${gap}`);
  });

  it("accepts Vancouver articles that mention another campus only in their body", () => {
    expect(
      nonVancouverReason({
        source: "news",
        url: "https://news.ubc.ca/2025/campus/story/",
        title: "Vancouver story",
        campus: "vancouver",
      }),
    ).toBeNull();
  });

  it("reports a prose source outside ubc.ca", () => {
    const base = inputs();
    const report = coverageReport({
      ...base,
      prose: [...base.prose, { host: "example.com", articles: 2 }],
    });
    expect(report.gaps).toContain("Non-UBC prose source admitted: example.com");
  });

  it("reports an unexplained registered host with no prose", () => {
    const report = coverageReport(
      inputs({ hosts: [{ host: "english.ubc.ca", registered: true, stored: false, articles: 0 }] }),
    );
    expect(report.gaps).toContain("Registered host has no crawled prose and no recorded explanation: english.ubc.ca");
  });

  it("reports a stored host folder that is not a known source", () => {
    const report = coverageReport(
      inputs({ hosts: [{ host: "unknown.ubc.ca", registered: false, stored: true, articles: 0 }] }),
    );
    expect(report.gaps).toContain("Stored host folder is not a known source: unknown.ubc.ca");
  });

  it("accepts a stored host folder for a documented dropped source", () => {
    const report = coverageReport(
      inputs({
        hosts: [{ host: "aquatics.ubc.ca", registered: false, stored: true, articles: 0 }],
        hostExplanations: {
          "aquatics.ubc.ca": { reason: "defunct", evidence: "https://aquatics.ubc.ca/", dropped: true },
        },
      }),
    );
    expect(report.gaps).toEqual([]);
  });

  it("accepts a dropped host with a recorded explanation", () => {
    const report = coverageReport(
      inputs({
        hostExplanations: {
          "aquatics.ubc.ca": { reason: "defunct", evidence: "https://aquatics.ubc.ca/", dropped: true },
        },
      }),
    );
    expect(report.gaps).toEqual([]);
    expect(report.hosts).toEqual({ registered: 0, withContent: 0, explained: 0, byReason: {} });
  });

  it("reports a dropped host that is still registered", () => {
    const report = coverageReport(
      inputs({
        hosts: [{ host: "aquatics.ubc.ca", registered: true, stored: false, articles: 0 }],
        hostExplanations: {
          "aquatics.ubc.ca": { reason: "defunct", evidence: "https://aquatics.ubc.ca/", dropped: true },
        },
      }),
    );
    expect(report.gaps).toContain("Dropped host is still registered: aquatics.ubc.ca");
  });

  it("reports a duplicate host whose canonical host has no articles", () => {
    const report = coverageReport(
      inputs({
        hosts: [
          { host: "sbme.ubc.ca", registered: false, stored: false, articles: 0 },
          { host: "bme.ubc.ca", registered: false, stored: false, articles: 0 },
        ],
        hostExplanations: {
          "sbme.ubc.ca": {
            reason: "duplicate",
            evidence: "https://bme.ubc.ca/",
            canonical: "bme.ubc.ca",
            dropped: true,
          },
        },
      }),
    );
    expect(report.gaps).toContain(
      "Duplicate host explanation names a canonical host with no articles: sbme.ubc.ca -> bme.ubc.ca",
    );
  });

  it("reports a graduate directory program without a crawled article", () => {
    const report = coverageReport(
      inputs({
        graduatePrograms: [
          {
            url: "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/phd-anthropology",
            hasContent: false,
            linked: true,
          },
        ],
      }),
    );
    expect(report.graduatePrograms).toEqual({ total: 1, withContent: 0 });
    expect(report.gaps).toContain(
      "Graduate directory program has no crawled article: https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/phd-anthropology",
    );
  });

  it("reports a program that the directory does not link", () => {
    const report = coverageReport(
      inputs({
        graduatePrograms: [
          {
            url: "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/phd-anthropology",
            hasContent: true,
            linked: false,
          },
        ],
      }),
    );
    expect(report.gaps).toContain(
      "Graduate program is not linked from the directory: https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/phd-anthropology",
    );
  });

  it("reports a directory page without a crawled article", () => {
    const report = coverageReport(
      inputs({
        graduateDirectoryPages: [
          { url: "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs?page=2", hasContent: false },
        ],
      }),
    );
    expect(report.gaps).toContain(
      "Graduate directory page has no crawled article: https://www.grad.ubc.ca/prospective-students/graduate-degree-programs?page=2",
    );
  });

  it("rejects a graduate program outside the Vancouver directory", () => {
    const report = coverageReport(
      inputs({
        graduatePrograms: [{ url: "https://www.grad.ok.ubc.ca/program", hasContent: true, linked: true }],
      }),
    );
    expect(report.gaps).toContain("Okanagan graduate program admitted: https://www.grad.ok.ubc.ca/program");
  });

  it("reports a residency program without a crawled article", () => {
    const report = coverageReport(
      inputs({
        pgmePrograms: [
          {
            name: "Urology",
            url: "https://urology.ubc.ca/residency-program/",
            article: "https://urology.med.ubc.ca/education/residency-program/",
            hasContent: false,
          },
        ],
      }),
    );
    expect(report.pgmePrograms).toEqual({ total: 1, withContent: 0 });
    expect(report.gaps).toContain(
      "PGME program has no crawled article: Urology (https://urology.med.ubc.ca/education/residency-program/)",
    );
  });

  it("reports an Okanagan residency program", () => {
    const report = coverageReport(
      inputs({
        pgmePrograms: [
          {
            name: "Okanagan Medicine",
            url: "https://medicine.ok.ubc.ca/residency/",
            article: "https://medicine.ok.ubc.ca/residency/",
            hasContent: true,
          },
        ],
      }),
    );
    expect(report.gaps).toContain("Okanagan PGME program admitted: Okanagan Medicine");
  });

  it("reports an AFC fellowship without a crawled article", () => {
    const report = coverageReport(
      inputs({
        pgmeAfcPrograms: [
          {
            name: "Retina",
            url: "https://ophthalmology.med.ubc.ca/education/fellowships/retina-vitreous/",
            article: "https://ophthalmology.med.ubc.ca/education/fellowships/retina-vitreous/",
            hasContent: false,
          },
        ],
      }),
    );
    expect(report.pgmeFellowships).toEqual({ total: 1, withContent: 0 });
    expect(report.gaps).toContain(
      "PGME fellowship has no crawled article: Retina (https://ophthalmology.med.ubc.ca/education/fellowships/retina-vitreous/)",
    );
  });

  it("detects Okanagan hosts without matching other UBC hosts", () => {
    for (const host of [
      "ok.ubc.ca",
      "ihlcdp.ok.ubc.ca",
      "ubco.ca",
      "smp.med.ubc.ca",
      "okanagan.calendar.ubc.ca",
      "OK.UBC.CA",
    ])
      expect(isOkanaganHost(host)).toBe(true);
    for (const host of ["ubc.ca", "www.ubc.ca", "vancouver.calendar.ubc.ca"]) expect(isOkanaganHost(host)).toBe(false);
    for (const host of ["ubc.ca", "www.ubc.ca", "vancouver.calendar.ubc.ca"])
      expect(isOfficialUbcHost(host)).toBe(true);
    for (const host of ["example.com", "ubc.ca.example.com", "notubc.ca"]) expect(isOfficialUbcHost(host)).toBe(false);
  });
});
