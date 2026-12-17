import { mkdir, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR } from "../core/output.ts";
import { stringifyJson } from "../core/serialization.ts";
import { object, string } from "../documents/source.ts";
import { hostSources } from "./hosts.ts";
import { readHostMarkdownEntries } from "./write.ts";

export const DOCUMENTS_INDEX_FILE = "documents-index.json";
export const DOCUMENTS_INDEX_FORMAT = "documents-index-v1";

export interface DocumentsIndexHost {
  host: string;
  title: string;
  site_name: string | null;
  status: string;
  mode: string;
  pipeline: string;
  articles: number;
  inventory_urls: number;
  markdown_bytes: number;
  articles_bytes: number;
  inventory_bytes: number;
  coverage_bytes: number;
  folder: string;
  articles_path: string;
  inventory_path: string;
  coverage_path: string;
  markdown_path: string;
}

export interface DocumentsIndexTotals {
  hosts: number;
  articles: number;
  inventory_urls: number;
  markdown_bytes: number;
  articles_bytes: number;
  inventory_bytes: number;
  coverage_bytes: number;
}

export interface DocumentsIndex {
  format: string;
  hosts: DocumentsIndexHost[];
  totals: DocumentsIndexTotals;
}

export interface HostIndexInput {
  host: string;
  title: string;
  site_name: string | null;
  status: string;
  mode: string;
  pipeline: string;
  articles: number;
  inventory_urls: number;
  markdown_bytes: number;
  articles_bytes: number;
  inventory_bytes: number;
  coverage_bytes: number;
}

export function documentsIndexEntry(input: HostIndexInput): DocumentsIndexHost {
  const folder = `documents/${input.host}`;
  return {
    host: input.host,
    title: input.title,
    site_name: input.site_name,
    status: input.status,
    mode: input.mode,
    pipeline: input.pipeline,
    articles: input.articles,
    inventory_urls: input.inventory_urls,
    markdown_bytes: input.markdown_bytes,
    articles_bytes: input.articles_bytes,
    inventory_bytes: input.inventory_bytes,
    coverage_bytes: input.coverage_bytes,
    folder,
    articles_path: `${folder}/articles.json`,
    inventory_path: `${folder}/_inventory.json`,
    coverage_path: `${folder}/_coverage.json`,
    markdown_path: `${folder}/markdown`,
  };
}

export function documentsIndexTotals(hosts: readonly DocumentsIndexHost[]): DocumentsIndexTotals {
  const totals: DocumentsIndexTotals = {
    hosts: hosts.length,
    articles: 0,
    inventory_urls: 0,
    markdown_bytes: 0,
    articles_bytes: 0,
    inventory_bytes: 0,
    coverage_bytes: 0,
  };
  for (const host of hosts) {
    totals.articles += host.articles;
    totals.inventory_urls += host.inventory_urls;
    totals.markdown_bytes += host.markdown_bytes;
    totals.articles_bytes += host.articles_bytes;
    totals.inventory_bytes += host.inventory_bytes;
    totals.coverage_bytes += host.coverage_bytes;
  }
  return totals;
}

async function sumFiles(folder: string, names: readonly string[]): Promise<number> {
  const sizes = await Promise.all(names.map(async (name) => (await stat(path.join(folder, name))).size));
  return sizes.reduce((sum, size) => sum + size, 0);
}

/** Build the compact root index from every stored host folder. */
export async function buildDocumentsIndex(root = DATA_DIR): Promise<DocumentsIndex> {
  const documentsRoot = path.join(root, "documents");
  const hostnames = (await readdir(documentsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const titles = new Map(hostSources().map((source) => [source.host, source.title]));
  const hosts: DocumentsIndexHost[] = [];
  for (const host of hostnames) {
    const folder = path.join(documentsRoot, host);
    const coverage = object(JSON.parse(await readFile(path.join(folder, "_coverage.json"), "utf8")));
    const entries = await readdir(folder, { withFileTypes: true });
    const markdownEntries = await readHostMarkdownEntries(folder);
    const articlesFiles = entries
      .filter((entry) => entry.isFile() && /^articles(?:\.\d{3})?\.json$/.test(entry.name))
      .map((entry) => entry.name);
    const inventoryFiles = entries
      .filter((entry) => entry.isFile() && /^_inventory(?:\.\d{3})?\.json$/.test(entry.name))
      .map((entry) => entry.name);
    const markdownFiles = markdownEntries.filter((entry) => entry.isFile()).map((entry) => entry.name);
    const [markdownBytes, articlesBytes, inventoryBytes, coverageBytes] = await Promise.all([
      sumFiles(path.join(folder, "markdown"), markdownFiles),
      sumFiles(folder, articlesFiles),
      sumFiles(folder, inventoryFiles),
      sumFiles(folder, ["_coverage.json"]),
    ]);
    const siteName = coverage.site_name === null ? null : string(coverage.site_name);
    const status = string(coverage.status);
    const mode = string(coverage.mode);
    const pipeline = string(coverage.pipeline);
    const articles = coverage.articles;
    const inventoryUrls = coverage.inventory_urls;
    if (
      !status ||
      !mode ||
      !pipeline ||
      typeof articles !== "number" ||
      !Number.isInteger(articles) ||
      articles < 0 ||
      typeof inventoryUrls !== "number" ||
      !Number.isInteger(inventoryUrls) ||
      inventoryUrls < 0
    )
      throw new Error(`Invalid coverage metadata: ${host}`);
    hosts.push(
      documentsIndexEntry({
        host,
        title: siteName ?? titles.get(host) ?? host,
        site_name: siteName,
        status,
        mode,
        pipeline,
        articles,
        inventory_urls: inventoryUrls,
        markdown_bytes: markdownBytes,
        articles_bytes: articlesBytes,
        inventory_bytes: inventoryBytes,
        coverage_bytes: coverageBytes,
      }),
    );
  }
  return { format: DOCUMENTS_INDEX_FORMAT, hosts, totals: documentsIndexTotals(hosts) };
}

/** Write the root index atomically after a scrape or data migration. */
export async function writeDocumentsIndex(root = DATA_DIR): Promise<DocumentsIndex> {
  const index = await buildDocumentsIndex(root);
  await mkdir(root, { recursive: true });
  const target = path.join(root, DOCUMENTS_INDEX_FILE);
  const temporary = `${target}.${process.pid}.tmp`;
  await writeFile(temporary, stringifyJson(index, 2), "utf8");
  await rename(temporary, target);
  return index;
}
