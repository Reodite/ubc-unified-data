import type { CoverageReport } from "../coverage/vancouver.ts";
import type { Row } from "../documents/source.ts";

const counts = new Intl.NumberFormat("en-US");

function count(value: number): string {
  return counts.format(value);
}

function plural(value: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count(value)} ${value === 1 ? singular : pluralForm}`;
}

function number(result: Row, key: string): number {
  const value = result[key];
  if (typeof value !== "number") throw new Error(`Summary expects a numeric ${key}`);
  return value;
}

function rows(result: Row, key: string): Row[] {
  const value = result[key];
  if (!Array.isArray(value)) throw new Error(`Summary expects ${key} rows`);
  return value as Row[];
}

function text(result: Row, key: string): string {
  const value = result[key];
  if (typeof value !== "string") throw new Error(`Summary expects a string ${key}`);
  return value;
}

function label(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Render host counts as one sentence; `categorized` states the flag the validator enforced. */
export function hostsSummary(result: Row, categorized: boolean): string {
  const hosts = number(result, "hosts");
  const hostLabel = `${categorized ? "categorized " : ""}${hosts === 1 ? "host" : "hosts"}`;
  return `## Host documents\n\n${plural(number(result, "documents"), "document")} across ${count(hosts)} ${hostLabel}.\n`;
}

/**
 * Render article and inventory counts for every prose source. `titles` maps subcategory keys
 * to manifest titles; a missing title falls back to the key.
 */
export function proseSummary(result: Row, titles: Readonly<Record<string, string>> = {}): string {
  const sources = rows(result, "subcategories");
  return [
    "## Prose articles",
    "",
    `${plural(number(result, "articles"), "article")} from ${plural(sources.length, "source")}.`,
    "",
    "<details>",
    "<summary>Articles by source</summary>",
    "",
    ...sources.map((source) => {
      const key = text(source, "subcategory");
      return `- ${titles[key] ?? key}: ${plural(number(source, "articles"), "article")} across ${plural(
        number(source, "inventory_urls"),
        "URL",
      )}, ${count(number(source, "unavailable"))} unavailable`;
    }),
    "",
    "</details>",
    "",
  ].join("\n");
}

/** Render fact and table counts per validated undergraduate group. */
export function undergradSummary(result: Row): string {
  const groups = rows(result, "groups");
  const tables = groups.reduce((sum, group) => sum + number(group, "tables"), 0);
  return [
    "## Undergraduate facts",
    "",
    `${plural(number(result, "records"), "record")} across ${plural(tables, "table")} in ${plural(
      groups.length,
      "group",
    )}.`,
    "",
    ...groups.map(
      (group) =>
        `- ${label(text(group, "group"))}: ${plural(number(group, "records"), "record")} in ${plural(
          number(group, "tables"),
          "table",
        )}`,
    ),
    "",
  ].join("\n");
}

/** Render program, department, host and study-level coverage plus any gaps. */
export function coverageSummary(report: CoverageReport): string {
  const coverage = (part: { total: number; withContent: number }) =>
    `${count(part.withContent)} of ${count(part.total)}`;
  const levels = report.studyLevels.map((level) => `${level.level} ${count(level.records)}`).join(", ");
  const lines = [
    "## Vancouver coverage",
    "",
    `- Programs: ${coverage(report.programs)} have content.`,
    `- Departments: ${coverage(report.departments)} have content.`,
    `- Graduate programs: ${coverage(report.graduatePrograms)} have content.`,
    `- Residency programs: ${coverage(report.pgmePrograms)} have content.`,
    `- Fellowships: ${coverage(report.pgmeFellowships)} have content.`,
    `- Hosts: ${count(report.hosts.withContent)} of ${count(report.hosts.registered)} have content; ${count(
      report.hosts.explained,
    )} have documented explanations.`,
    ...(levels ? [`- Study levels: ${levels}.`] : []),
    "",
  ];
  if (report.gaps.length)
    lines.push(`${plural(report.gaps.length, "gap")}:`, "", ...report.gaps.map((gap) => `- ${gap}`), "");
  else lines.push("No gaps.", "");
  return lines.join("\n");
}
