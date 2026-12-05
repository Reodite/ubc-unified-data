import { readFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import type { CoverageInputs, CoverageRecord, CoverageTerm, ProseCoverage } from "./vancouver.ts";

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
  for (const raw of tables) {
    const key = (raw as { subcategory?: unknown }).subcategory;
    if (typeof key !== "string" || !key) throw new Error(`Prose catalog table has no subcategory: ${catalogFile}`);
    const articles = await readRows<{ source_url?: unknown }>(path.join(root, "prose", key, "articles.json"));
    const host = articles.length ? hostOf(articles[0]?.source_url) : /^[a-z0-9.-]+$/i.test(key) ? key : "";
    prose.push({ key, host, articles: articles.length });
  }

  return { faculties, schools, departments, programs, pages, courses, subjects, prose };
}
