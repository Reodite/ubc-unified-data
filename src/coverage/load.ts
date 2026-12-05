import { readFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { registeredHostnames } from "../host-crawl/registry.ts";
import { proseSources } from "../prose/catalog.ts";
import type {
  CoverageInputs,
  CoverageRecord,
  CoverageTerm,
  GraduateProgramCoverage,
  HostCoverage,
  ProseCoverage,
} from "./vancouver.ts";

async function readRows<T>(file: string): Promise<T[]> {
  const payload: unknown = JSON.parse(await readFile(file, "utf8"));
  if (!Array.isArray(payload)) throw new Error(`Expected a row array: ${file}`);
  return payload as T[];
}

function hostOf(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}

const GRADUATE_DIRECTORY = "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs";
const GRADUATE_ADMIN_DIRECTORY = "https://www.grad.ubc.ca/graduate-degree-programs-admin-faculties";
const NON_PROGRAM_PAGES = new Set(["unit", "specialization"]);

function trimmedPath(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Directory pages are the unpaginated list plus its numbered pages and the faculty list. */
function isGraduateDirectory(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "www.grad.ubc.ca") return false;
    const pathname = trimmedPath(parsed.pathname);
    if (pathname === trimmedPath(new URL(GRADUATE_ADMIN_DIRECTORY).pathname)) return true;
    if (pathname !== trimmedPath(new URL(GRADUATE_DIRECTORY).pathname)) return false;
    const page = parsed.searchParams.get("page");
    return page === null || /^\d+$/.test(page);
  } catch {
    return false;
  }
}

function graduateProgramLinks(articles: readonly { source_url: string; links: Array<{ url: string }> }[]): string[] {
  const links = new Set<string>();
  for (const article of articles) {
    if (!isGraduateDirectory(article.source_url)) continue;
    for (const link of article.links ?? []) {
      try {
        const parsed = new URL(link.url);
        if (parsed.hostname !== "www.grad.ubc.ca") continue;
        const pathname = trimmedPath(parsed.pathname);
        const prefix = `${trimmedPath(new URL(GRADUATE_DIRECTORY).pathname)}/`;
        if (!pathname.startsWith(prefix)) continue;
        const slug = pathname.slice(prefix.length);
        if (!slug || slug.includes("/") || NON_PROGRAM_PAGES.has(slug)) continue;
        links.add(pathname);
      } catch {
        continue;
      }
    }
  }
  return [...links].sort();
}

/**
 * Load the crawled inputs the coverage report needs from a data directory.
 * Reads the Vancouver calendar tables and every prose article envelope so a
 * source host reflects the pages actually admitted, not its catalog key.
 */
export async function loadVancouverCoverage(root = DATA_DIR): Promise<CoverageInputs> {
  const calendar = path.join(root, "academic-calendar", "vancouver");
  const [faculties, schools, departments, programs, pages, courses, subjects] = await Promise.all([
    readRows<CoverageTerm>(path.join(calendar, "faculties.json")),
    readRows<CoverageTerm>(path.join(calendar, "schools.json")),
    readRows<CoverageTerm>(path.join(calendar, "departments.json")),
    readRows<CoverageRecord>(path.join(calendar, "programs.json")),
    readRows<CoverageRecord>(path.join(calendar, "pages.json")),
    readRows<CoverageRecord>(path.join(calendar, "courses.json")),
    readRows<CoverageRecord>(path.join(calendar, "subjects.json")),
  ]);

  const catalogFile = path.join(root, "prose", "_catalog.json");
  const catalog: unknown = JSON.parse(await readFile(catalogFile, "utf8"));
  const tables = (catalog as { tables?: unknown }).tables;
  if (!Array.isArray(tables)) throw new Error(`Prose catalog has no table array: ${catalogFile}`);

  const prose: ProseCoverage[] = [];
  const articlesByKey = new Map<string, number>();
  let graduateArticles: Array<{ source_url: string; links: Array<{ url: string }>; content_markdown?: string }> = [];
  for (const raw of tables) {
    const key = (raw as { subcategory?: unknown }).subcategory;
    if (typeof key !== "string" || !key) throw new Error(`Prose catalog table has no subcategory: ${catalogFile}`);
    const articleFile = path.join(root, "prose", key, "articles.json");
    const articles = await readRows<{
      source_url?: unknown;
      links?: Array<{ url: string }>;
      content_markdown?: string;
    }>(articleFile).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    const host = articles.length ? hostOf(articles[0]?.source_url) : /^[a-z0-9.-]+$/i.test(key) ? key : "";
    prose.push({ key, host, articles: articles.length });
    articlesByKey.set(key, articles.length);
    if (key === "graduate-studies")
      graduateArticles = articles.flatMap((article) =>
        typeof article.source_url === "string"
          ? [{ source_url: article.source_url, links: article.links ?? [], content_markdown: article.content_markdown }]
          : [],
      );
  }

  const registry = new Set(registeredHostnames());
  const hostTotals = new Map<string, { registered: boolean; articles: number }>();
  for (const host of registry) hostTotals.set(host, { registered: true, articles: 0 });
  for (const source of proseSources([], [...registry])) {
    const host = source.host.toLowerCase();
    const row = hostTotals.get(host) ?? { registered: registry.has(host), articles: 0 };
    row.articles += articlesByKey.get(source.key) ?? 0;
    hostTotals.set(host, row);
  }
  const hosts: HostCoverage[] = [...hostTotals]
    .map(([host, row]) => ({ host, ...row }))
    .sort((a, b) => a.host.localeCompare(b.host, "en"));

  const articleByUrl = new Map(
    graduateArticles.map((article) => [trimmedPath(new URL(article.source_url).pathname), article]),
  );
  const graduatePrograms: GraduateProgramCoverage[] = graduateProgramLinks(graduateArticles).map((pathname) => ({
    url: `https://www.grad.ubc.ca${pathname}`,
    hasContent: Boolean(articleByUrl.get(pathname)?.content_markdown?.trim()),
  }));

  return {
    faculties,
    schools,
    departments,
    programs,
    pages,
    courses,
    subjects,
    prose,
    hosts,
    hostExplanations: {},
    graduatePrograms,
  };
}
