/**
 * Coverage proof for UBC Vancouver: every calendar faculty, school, department,
 * program and study level must have crawled content, not merely a registered host.
 *
 * Unit and program authority is the Vancouver academic calendar. Departments must be
 * referenced by crawled calendar prose, course or subject text. Prose-backed study
 * levels name the catalog source that must contain articles. Okanagan hosts are
 * rejected wherever a URL or host is admitted.
 */

export interface CoverageTerm {
  name: string;
  alias?: string | null;
  campus?: string | null;
}

export interface CoverageRecord {
  title?: string | null;
  url?: string | null;
  alias?: string | null;
  text?: string | null;
  body?: unknown;
  level?: string | null;
  kind?: string | null;
  faculty?: string | null;
  word_count?: number | null;
  field_course_title?: string | null;
  field_tax_subject_title?: string | null;
  description_text?: string | null;
  name?: string | null;
}

export interface ProseCoverage {
  host: string;
  articles: number;
}

export interface ArticleRef {
  source: string;
  url: string;
  title?: string | null;
  campus?: string | null;
}

export interface HostCoverage {
  host: string;
  registered: boolean;
  stored: boolean;
  articles: number;
}

export interface HostExplanation {
  reason: "defunct" | "duplicate" | "non-vancouver" | "non-ubc" | "restricted" | "no-content" | "off-topic";
  evidence: string;
  canonical?: string;
  dropped?: boolean;
}

export interface GraduateProgramCoverage {
  url: string;
  hasContent: boolean;
  linked: boolean;
}

export interface GraduateDirectoryPage {
  url: string;
  hasContent: boolean;
}

export interface PgmeProgramCoverage {
  name: string;
  url: string;
  article: string;
  hasContent: boolean;
}

export interface CoverageInputs {
  faculties: readonly CoverageTerm[];
  schools: readonly CoverageTerm[];
  departments: readonly CoverageTerm[];
  programs: readonly CoverageRecord[];
  pages: readonly CoverageRecord[];
  courses: readonly CoverageRecord[];
  subjects: readonly CoverageRecord[];
  prose: readonly ProseCoverage[];
  hosts: readonly HostCoverage[];
  hostExplanations: Readonly<Record<string, HostExplanation>>;
  graduatePrograms: readonly GraduateProgramCoverage[];
  graduateDirectoryPages: readonly GraduateDirectoryPage[];
  pgmePrograms: readonly PgmeProgramCoverage[];
  pgmeAfcPrograms: readonly PgmeProgramCoverage[];
  articleRefs: readonly ArticleRef[];
}

export interface UnitCoverage {
  name: string;
  programs: number;
  proseArticles: number;
}

export interface StudyLevelCoverage {
  level: string;
  records: number;
  sources: string[];
}

export interface CoverageReport {
  units: UnitCoverage[];
  programs: { total: number; withContent: number };
  departments: { total: number; withContent: number };
  graduatePrograms: { total: number; withContent: number };
  pgmePrograms: { total: number; withContent: number };
  pgmeFellowships: { total: number; withContent: number };
  hosts: { registered: number; withContent: number; explained: number; byReason: Record<string, number> };
  studyLevels: StudyLevelCoverage[];
  okanaganUrls: string[];
  nonVancouverArticles: string[];
  gaps: string[];
}

/**
 * Program pages whose path segment differs from the taxonomy term for the same unit.
 * The calendar page tree renamed the School of Nursing; its taxonomy term still uses
 * the former slug.
 */
const UNIT_SLUG_ALIASES: Record<string, string> = {
  "macisaac-school-nursing": "school-nursing",
};

/** Units with no calendar program pages; their public content comes from these sources. */
const PROSE_ONLY_UNITS: Record<string, readonly string[]> = {
  "Peter A. Allard School of Law": ["allard.ubc.ca"],
  "Vantage College": ["vantagecollege.ubc.ca"],
};

/** Study levels proven by prose sources rather than calendar program pages. */
const LEVEL_SOURCES: Record<string, readonly string[]> = {
  postdoctoral: ["postdocs.ubc.ca"],
  continuing: ["extendedlearning.ubc.ca", "wpl.ubc.ca", "opl.educ.ubc.ca"],
  residency: ["postgrad.med.ubc.ca", "emresidency.med.ubc.ca"],
  exchange: ["goglobal.ubc.ca"],
};

const CALENDAR_LEVELS = new Set(["undergraduate", "masters", "doctoral", "certificate"]);
const VANCOUVER_CALENDAR = "vancouver.calendar.ubc.ca";
/** Professional degrees exclude research master's degrees and the PhD. */
const PROFESSIONAL_DEGREE = /^(?:Doctor of (?!Philosophy\b)|Master of (?!Science\b|Arts\b|Applied Science\b))/;
const DIPLOMA_DEGREE = /^Diploma\b/;
const OKANAGAN_HOST =
  /^(?:[a-z0-9-]+\.)*ok\.ubc\.ca$|^(?:[a-z0-9-]+\.)*ubco\.ca$|^smp\.med\.ubc\.ca$|^okanagan\.ubc\.ca$/i;
const OKANAGAN_LABEL = /(?:^|\.)okanagan\./i;
const OKANAGAN_PATH = /(?:^|[/._-])(?:okanagan|ubco)(?=$|[/._-])/i;
const OKANAGAN_TITLE = /\b(?:UBC\s+)?Okanagan\b|\bUBCO\b/i;

/** True when an official host or URL belongs to UBC Okanagan. */
export function isOkanaganHost(hostname: string): boolean {
  return OKANAGAN_HOST.test(hostname) || OKANAGAN_LABEL.test(hostname);
}

/** True for ubc.ca and its subdomains. */
export function isOfficialUbcHost(hostname: string): boolean {
  return hostname === "ubc.ca" || hostname.endsWith(".ubc.ca");
}

/**
 * Name why a crawled article belongs outside Vancouver coverage. Hosts, paths and titles are
 * checked so a UBC-wide feed cannot reintroduce Okanagan material through a Vancouver URL.
 */
export function nonVancouverReason(article: ArticleRef): string | null {
  let url: URL;
  try {
    url = new URL(article.url);
  } catch {
    return "invalid article URL";
  }
  if (isOkanaganHost(url.hostname)) return "UBC Okanagan host";
  if (!isOfficialUbcHost(url.hostname)) return "non-UBC host";
  if (OKANAGAN_PATH.test(url.pathname)) return "UBC Okanagan path";
  if (OKANAGAN_TITLE.test(article.title ?? "")) return "UBC Okanagan title";
  if ((article.campus ?? "").toLowerCase() === "okanagan") return "UBC Okanagan campus";
  return null;
}

function normalizeName(value: string): string {
  return value.replace(/^The\s+/, "").trim();
}

function bodyText(body: unknown): string {
  if (typeof body === "string") return body.replace(/<[^>]*>/g, " ");
  if (body && typeof body === "object" && typeof (body as { value?: unknown }).value === "string")
    return (body as { value: string }).value.replace(/<[^>]*>/g, " ");
  return "";
}

function recordText(record: CoverageRecord): string {
  return [
    record.title ?? "",
    record.name ?? "",
    record.text ?? "",
    bodyText(record.body),
    record.field_course_title ?? "",
    record.field_tax_subject_title ?? "",
    record.description_text ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

function words(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word && word !== "and" && word !== "the");
}

function mentions(record: CoverageRecord, name: string, slug: string): boolean {
  const url = `${record.url ?? ""} ${record.alias ?? ""}`.toLowerCase();
  if (slug && url.includes(slug)) return true;
  const available = new Set(words(recordText(record)));
  const required = words(name);
  return required.length > 0 && required.every((word) => available.has(word));
}

function hasContent(record: CoverageRecord): boolean {
  return Boolean(`${record.text ?? ""} ${bodyText(record.body)}`.trim());
}

function recordKey(record: CoverageRecord): string {
  return record.url || record.alias || record.title || "(unnamed program)";
}

function categoryOf(term: CoverageTerm): string {
  return (term.alias ?? "").split("/").filter(Boolean).pop() ?? "";
}

/** The unit segment of a calendar program path, empty for standalone pages. */
function programSlug(record: CoverageRecord): string {
  const segments = (record.alias ?? "").split("/").filter(Boolean);
  return segments[0] === "faculties-colleges-and-schools" ? (segments[1] ?? "") : "";
}

/** Compare crawled calendar and prose data against the required coverage surface. */
export function coverageReport(inputs: CoverageInputs): CoverageReport {
  const gaps: string[] = [];
  const proseArticles = new Map(inputs.prose.map((source) => [source.host, source.articles]));
  const programs = inputs.programs.filter((program) => hasContent(program));

  const unitNames = new Map<string, string>();
  for (const term of [...inputs.faculties, ...inputs.schools])
    unitNames.set(categoryOf(term), normalizeName(term.name));

  for (const term of [...inputs.faculties, ...inputs.schools, ...inputs.departments]) {
    if (!term.name.trim()) gaps.push(`Calendar term has no name: ${term.alias ?? "(no alias)"}`);
    if (term.campus !== "vancouver") gaps.push(`Calendar term is not Vancouver: ${term.name}`);
  }

  const termSlugByName = new Map([...unitNames].map(([slug, name]) => [name, slug]));
  const unitKey = (program: CoverageRecord): string => {
    const slug = programSlug(program);
    if (slug) {
      const canonical = UNIT_SLUG_ALIASES[slug] ?? slug;
      if (unitNames.has(canonical)) return canonical;
    }
    const name = normalizeName(program.faculty ?? "");
    const byName = termSlugByName.get(name);
    if (byName) return byName;
    if (slug) return slug;
    return name ? `name:${name}` : "";
  };

  for (const program of programs) {
    const key = unitKey(program);
    if (key && !unitNames.has(key)) unitNames.set(key, normalizeName(program.faculty ?? ""));
  }
  const unitPrograms = new Map<string, number>();
  for (const program of programs) {
    const key = unitKey(program);
    if (key) unitPrograms.set(key, (unitPrograms.get(key) ?? 0) + 1);
  }

  const units: UnitCoverage[] = [...unitNames]
    .map(([slug, name]) => {
      const sources = PROSE_ONLY_UNITS[name] ?? [];
      const proseCount = sources.reduce((sum, key) => sum + (proseArticles.get(key) ?? 0), 0);
      for (const key of sources)
        if (!proseArticles.has(key)) gaps.push(`Unit ${name} names a missing prose source: ${key}`);
      const programCount = unitPrograms.get(slug) ?? 0;
      if (programCount === 0 && proseCount === 0) gaps.push(`Unit ${name} has no crawled content`);
      return { name, programs: programCount, proseArticles: proseCount };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

  let programsWithContent = 0;
  const programUrls = new Set<string>();
  for (const program of inputs.programs) {
    const key = recordKey(program);
    if (program.url) {
      if (programUrls.has(program.url)) gaps.push(`Duplicate program URL: ${program.url}`);
      programUrls.add(program.url);
    }
    if (!(program.title ?? "").trim()) gaps.push(`Program has no title: ${key}`);
    if (!hasContent(program)) gaps.push(`Program has no crawled body: ${key}`);
    else programsWithContent++;
    const url = program.url ?? "";
    let host = "";
    try {
      host = new URL(url).hostname;
    } catch {
      host = "";
    }
    if (isOkanaganHost(host)) gaps.push(`Okanagan program URL admitted: ${url}`);
    else if (host !== VANCOUVER_CALENDAR) gaps.push(`Program is not on the Vancouver calendar: ${key}`);
    if (!CALENDAR_LEVELS.has(program.level ?? "")) gaps.push(`Program has no official study level: ${key}`);
    if (!unitKey(program)) gaps.push(`Program has no unit attribution: ${key}`);
  }

  const hostRows = new Map(inputs.hosts.map((row) => [row.host.toLowerCase(), row]));
  let hostsWithContent = 0;
  let hostsExplained = 0;
  const hostsByReason: Record<string, number> = {};
  for (const row of inputs.hosts) {
    const host = row.host.toLowerCase();
    if (!row.registered) {
      if (row.stored && !inputs.hostExplanations[host]?.dropped)
        gaps.push(`Stored host folder is not a known source: ${host}`);
      continue;
    }
    if (isOkanaganHost(host)) gaps.push(`Okanagan registered host admitted: ${host}`);
    else if (!isOfficialUbcHost(host)) gaps.push(`Non-UBC registered host admitted: ${host}`);
    if (row.articles > 0) {
      hostsWithContent++;
      continue;
    }
    const explanation = inputs.hostExplanations[host];
    if (!explanation) {
      gaps.push(`Registered host has no crawled prose and no recorded explanation: ${host}`);
      continue;
    }
    hostsExplained++;
    hostsByReason[explanation.reason] = (hostsByReason[explanation.reason] ?? 0) + 1;
    if (!/^https:\/\//.test(explanation.evidence)) gaps.push(`Host explanation has no URL evidence: ${host}`);
  }
  for (const [raw, explanation] of Object.entries(inputs.hostExplanations)) {
    const host = raw.toLowerCase();
    const row = hostRows.get(host);
    if (!/^https:\/\//.test(explanation.evidence)) gaps.push(`Host explanation has no URL evidence: ${host}`);
    if (explanation.dropped) {
      if (row?.registered) gaps.push(`Dropped host is still registered: ${host}`);
    } else if (!row?.registered) gaps.push(`Host explanation is for an unregistered host: ${host}`);
    if (explanation.reason === "duplicate") {
      const canonical = hostRows.get((explanation.canonical ?? "").toLowerCase());
      if (!canonical || canonical.articles === 0)
        gaps.push(
          `Duplicate host explanation names a canonical host with no articles: ${host} -> ${explanation.canonical ?? "(missing)"}`,
        );
    }
  }

  let graduateWithContent = 0;
  for (const program of inputs.graduatePrograms) {
    let host = "";
    try {
      host = new URL(program.url).hostname;
    } catch {
      host = "";
    }
    if (isOkanaganHost(host)) gaps.push(`Okanagan graduate program admitted: ${program.url}`);
    else if (host !== "www.grad.ubc.ca") gaps.push(`Graduate program is not on the graduate directory: ${program.url}`);
    if (program.hasContent) graduateWithContent++;
    else gaps.push(`Graduate directory program has no crawled article: ${program.url}`);
    if (!program.linked) gaps.push(`Graduate program is not linked from the directory: ${program.url}`);
  }
  if (inputs.graduatePrograms.length === 0) gaps.push("Graduate program directory has no crawled programs");
  for (const page of inputs.graduateDirectoryPages)
    if (!page.hasContent) gaps.push(`Graduate directory page has no crawled article: ${page.url}`);
  if (inputs.graduateDirectoryPages.length === 0) gaps.push("Graduate program directory has no crawled pages");

  const checkPgme = (label: string, programs: readonly PgmeProgramCoverage[]): number => {
    let covered = 0;
    for (const program of programs) {
      if (program.hasContent) covered++;
      else gaps.push(`${label} has no crawled article: ${program.name} (${program.article})`);
      for (const value of [program.url, program.article]) {
        let host = "";
        try {
          host = new URL(value).hostname;
        } catch {
          host = "";
        }
        if (!host) gaps.push(`${label} has an invalid URL: ${program.name}`);
        else if (isOkanaganHost(host)) gaps.push(`Okanagan ${label} admitted: ${program.name}`);
        else if (!isOfficialUbcHost(host)) gaps.push(`Non-UBC ${label} admitted: ${program.name}`);
      }
    }
    return covered;
  };
  const pgmeWithContent = checkPgme("PGME program", inputs.pgmePrograms);
  const pgmeFellowshipsWithContent = checkPgme("PGME fellowship", inputs.pgmeAfcPrograms);
  if (inputs.pgmePrograms.length === 0) gaps.push("PGME program directory has no recorded programs");
  if (inputs.pgmeAfcPrograms.length === 0) gaps.push("PGME fellowship directory has no recorded programs");

  const calendarRecords = [...inputs.programs, ...inputs.pages, ...inputs.courses, ...inputs.subjects];
  let departmentsWithContent = 0;
  for (const department of inputs.departments) {
    const slug = categoryOf(department);
    if (calendarRecords.some((record) => mentions(record, department.name, slug))) departmentsWithContent++;
    else gaps.push(`Department is not referenced by crawled calendar content: ${department.name}`);
  }

  const levelRecords = (predicate: (program: CoverageRecord) => boolean) => programs.filter(predicate).length;
  const studyLevels: StudyLevelCoverage[] = [
    {
      level: "undergraduate",
      records: levelRecords((program) => program.level === "undergraduate"),
      sources: ["you.ubc.ca"],
    },
    {
      level: "graduate",
      records: levelRecords((program) => program.level === "masters" || program.level === "doctoral"),
      sources: ["www.grad.ubc.ca"],
    },
    {
      level: "professional",
      records: levelRecords((program) => PROFESSIONAL_DEGREE.test(program.title ?? "")),
      sources: [
        "www.sauder.ubc.ca",
        "allard.ubc.ca",
        "www.med.ubc.ca",
        "www.dentistry.ubc.ca",
        "wpl.ubc.ca",
        "opl.educ.ubc.ca",
      ],
    },
    {
      level: "diploma",
      records: levelRecords((program) => DIPLOMA_DEGREE.test(program.title ?? "")),
      sources: ["educ.ubc.ca"],
    },
    {
      level: "certificate",
      records: levelRecords((program) => program.level === "certificate" || /certificate/i.test(program.title ?? "")),
      sources: ["extendedlearning.ubc.ca"],
    },
    {
      level: "co-op",
      records: levelRecords((program) => program.kind === "coop"),
      sources: ["coop.ubc.ca", "sciencecoop.ubc.ca", "coop.apsc.ubc.ca"],
    },
  ];
  for (const [level, sources] of Object.entries(LEVEL_SOURCES)) {
    const articles = sources.reduce((sum, key) => sum + (proseArticles.get(key) ?? 0), 0);
    studyLevels.push({ level, records: articles, sources: [...sources] });
  }
  for (const level of studyLevels) {
    if (level.records === 0) gaps.push(`Study level ${level.level} has no crawled content`);
    for (const key of level.sources) {
      if (!proseArticles.has(key)) gaps.push(`Study level ${level.level} names a missing prose source: ${key}`);
      else if ((proseArticles.get(key) ?? 0) === 0)
        gaps.push(`Study level ${level.level} source has no articles: ${key}`);
    }
  }

  const okanaganUrls = inputs.prose
    .filter((source) => source.host && isOkanaganHost(source.host))
    .map((source) => source.host.toLowerCase());
  for (const host of okanaganUrls) gaps.push(`Okanagan prose source admitted: ${host}`);
  for (const source of inputs.prose)
    if (source.host && !isOfficialUbcHost(source.host.toLowerCase()))
      gaps.push(`Non-UBC prose source admitted: ${source.host}`);

  const nonVancouverArticles: string[] = [];
  for (const article of inputs.articleRefs) {
    const reason = nonVancouverReason(article);
    if (!reason) continue;
    nonVancouverArticles.push(`${article.source}: ${article.url} (${reason})`);
    gaps.push(`Non-Vancouver article admitted: ${article.source}: ${article.url} (${reason})`);
  }

  return {
    units,
    programs: { total: inputs.programs.length, withContent: programsWithContent },
    departments: { total: inputs.departments.length, withContent: departmentsWithContent },
    graduatePrograms: { total: inputs.graduatePrograms.length, withContent: graduateWithContent },
    pgmePrograms: { total: inputs.pgmePrograms.length, withContent: pgmeWithContent },
    pgmeFellowships: { total: inputs.pgmeAfcPrograms.length, withContent: pgmeFellowshipsWithContent },
    hosts: {
      registered: inputs.hosts.filter((row) => row.registered).length,
      withContent: hostsWithContent,
      explained: hostsExplained,
      byReason: Object.fromEntries(Object.entries(hostsByReason).sort()),
    },
    studyLevels,
    okanaganUrls: [...new Set(okanaganUrls)].sort(),
    nonVancouverArticles,
    gaps,
  };
}
