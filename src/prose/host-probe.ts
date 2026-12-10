import { load } from "cheerio";
import { plainText } from "../documents/source.ts";
import { ProseFetchError, type ProseClient } from "./client.ts";
import type { HostTierRecord } from "./host-tiers.ts";
import { interstitialTitle } from "./html.ts";

export type PageRenderer = (url: string) => Promise<{ url: string; status: number; html: string }>;

export type HttpOutcome = "http" | "render" | "dead";

export interface HttpProbe {
  host: string;
  url: string;
  status: number | null;
  outcome: HttpOutcome;
  reason: string;
}

/** Which pages decide a host's tier: content pages that should work, plus a page that failed before. */
export interface ProbePlan {
  host: string;
  samples: string[];
  blocked: string | null;
}

/** What plain HTTP established about a host before any rendering. */
export interface Assessment {
  host: string;
  evidence: string;
  http_status: number | null;
  reason: string;
  decision: HttpOutcome;
  /** True when a sampled page answered plain HTTP, so the host itself works. */
  httpWorks: boolean;
  renderUrl: string | null;
}

export interface HostProbeResult {
  tier: "http" | "browser" | "dead";
  record: HostTierRecord;
}

/** Failures a rendered page can pass: bot walls, rate limits, transient server errors and timeouts. */
const RENDERABLE =
  /403|429|access interstitial|unusual activity|temporarily unavailable|rate limit|timed out|timeout|aborted|fetch failed|ECONNRESET|socket hang up|HTTP 5\d\d/i;
/** Failures no renderer can fix: missing DNS, refused connections and certificate errors. */
const UNFIXABLE = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|EHOSTUNREACH|CERT_|ERR_TLS|certificate/i;
/** Text a page must carry before its host counts as collectable; shortcode markers alone are not content. */
const MINIMUM_PAGE_TEXT = 200;

function hasPageText(html: string): boolean {
  return plainText(html).trim().length >= MINIMUM_PAGE_TEXT;
}

export function homepageOf(host: string): string {
  return `https://${host}/`;
}

/**
 * Choose the pages that decide a host's tier: up to four collected content pages plus the homepage,
 * and a previously blocked page when one is recorded.
 */
export function probePlan(host: string, inventory: readonly unknown[]): ProbePlan {
  const rows = inventory.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object",
  );
  const url = (entry: Record<string, unknown> | undefined): string => {
    const value = entry && typeof entry.url === "string" ? entry.url : "";
    return /^https:\/\/[^\s]+$/.test(value) ? value : "";
  };
  const samples: string[] = [];
  for (const row of rows)
    if (row.status === "collected" && url(row) && url(row) !== homepageOf(host) && !samples.includes(url(row)))
      samples.push(url(row));
  samples.splice(4);
  samples.push(homepageOf(host));
  const blocked =
    url(rows.find((entry) => entry.status === "unavailable" && RENDERABLE.test(String(entry.reason ?? "")))) || null;
  return { host, samples, blocked: blocked && !samples.includes(blocked) ? blocked : null };
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Fetch one page with plain HTTP and decide whether it needs rendering, works, or is unreachable. */
export async function probeHttp(host: string, url: string, client: Pick<ProseClient, "get">): Promise<HttpProbe> {
  try {
    const response = await client.get(url);
    const page = load(response.body);
    const title = page("title").text();
    if (interstitialTitle(title))
      return {
        host,
        url: response.url,
        status: response.status,
        outcome: "render",
        reason: `HTTP 200 interstitial titled "${title.trim()}"`,
      };
    if (!hasPageText(page("body").html() ?? ""))
      return {
        host,
        url: response.url,
        status: response.status,
        outcome: "render",
        reason: "HTTP 200 without server-rendered text",
      };
    return { host, url: response.url, status: response.status, outcome: "http", reason: "Plain HTTP returned content" };
  } catch (error) {
    const failure = message(error);
    const status = error instanceof ProseFetchError ? error.status : null;
    const kind = error instanceof ProseFetchError ? error.kind : "invalid";
    if (status === 401) return { host, url, status, outcome: "dead", reason: "HTTP 401 requires authentication" };
    if (status === 404 || status === 410) return { host, url, status, outcome: "dead", reason: `HTTP ${status}` };
    if (UNFIXABLE.test(failure)) return { host, url, status, outcome: "dead", reason: `network failure: ${failure}` };
    if (status !== null && (status === 403 || status === 429 || status >= 500))
      return { host, url, status, outcome: "render", reason: `HTTP ${status}` };
    if (kind === "network") return { host, url, status, outcome: "render", reason: `network failure: ${failure}` };
    return { host, url, status, outcome: "dead", reason: failure };
  }
}

/**
 * Decide a host from sampled content pages, then from a previously blocked page when one exists.
 * A host is only dead when no sampled page responds to plain HTTP and nothing can be rendered.
 */
export async function assessHost(plan: ProbePlan, client: Pick<ProseClient, "get">): Promise<Assessment> {
  let works: HttpProbe | null = null;
  let renderable: HttpProbe | null = null;
  let last: HttpProbe | null = null;
  for (const sample of plan.samples) {
    const probe = await probeHttp(plan.host, sample, client);
    last = probe;
    if (probe.outcome === "http") {
      works = probe;
      break;
    }
    if (probe.outcome === "render" && !renderable) renderable = probe;
  }
  if (works) {
    const base = { host: plan.host, evidence: works.url, http_status: works.status, httpWorks: true };
    if (!plan.blocked) return { ...base, decision: "http", reason: "Plain HTTP returned content", renderUrl: null };
    const blocked = await probeHttp(plan.host, plan.blocked, client);
    if (blocked.outcome === "http")
      return {
        ...base,
        decision: "http",
        reason: "Plain HTTP returned content for content and previously blocked pages",
        renderUrl: null,
      };
    if (blocked.outcome === "render")
      return {
        ...base,
        evidence: blocked.url,
        http_status: blocked.status,
        decision: "render",
        reason: blocked.reason,
        renderUrl: blocked.url,
      };
    return {
      ...base,
      evidence: blocked.url,
      http_status: blocked.status,
      decision: "http",
      reason: `Plain HTTP returned content; blocked page remains unavailable (${blocked.reason})`,
      renderUrl: null,
    };
  }
  const failure = last ?? {
    host: plan.host,
    url: homepageOf(plan.host),
    status: null,
    outcome: "dead" as const,
    reason: "No probe page",
  };
  // Nothing answered plain HTTP: the homepage decides whether rendering works at all on this host.
  const home = homepageOf(plan.host);
  const base = { host: plan.host, evidence: home, http_status: failure.status, httpWorks: false };
  if (renderable) return { ...base, decision: "render", reason: renderable.reason, renderUrl: home };
  return { ...base, decision: "dead", reason: failure.reason, renderUrl: null };
}

/** Record a host that plain HTTP already settled. */
export function conclude(assessment: Assessment, checkedAt: string): HostProbeResult {
  return {
    tier: assessment.decision === "http" ? "http" : "dead",
    record: {
      host: assessment.host,
      reason: assessment.reason,
      evidence: assessment.evidence,
      http_status: assessment.http_status,
      rendered_status: null,
      observed_by: "probe",
      checked_at: checkedAt,
    },
  };
}

/** Render the blocked page and decide whether the host needs the browser, still works over HTTP, or is dead. */
export async function concludeRender(
  assessment: Assessment,
  renderer: PageRenderer,
  checkedAt: string,
): Promise<HostProbeResult> {
  const record = (tier: "http" | "browser" | "dead", reason: string, rendered: number | null): HostProbeResult => ({
    tier,
    record: {
      host: assessment.host,
      reason,
      evidence: assessment.evidence,
      http_status: assessment.http_status,
      rendered_status: rendered,
      observed_by: "probe",
      checked_at: checkedAt,
    },
  });
  try {
    const page = await renderer(assessment.renderUrl ?? assessment.evidence);
    if (page.status !== 200)
      return assessment.httpWorks
        ? record("http", `${assessment.reason}; rendered HTTP ${page.status}`, page.status)
        : record("dead", `${assessment.reason}; rendered HTTP ${page.status}`, page.status);
    const rendered = load(page.html);
    const body = rendered("body").html() ?? "";
    if (interstitialTitle(rendered("title").text()) || !hasPageText(body))
      return assessment.httpWorks
        ? record("http", `${assessment.reason}; rendered page has no article text`, page.status)
        : record("dead", `${assessment.reason}; rendered page has no article text`, page.status);
    return record("browser", `${assessment.reason}; rendered page served content`, page.status);
  } catch (error) {
    const reason = `${assessment.reason}; rendered fetch failed: ${message(error)}`;
    return assessment.httpWorks ? record("http", reason, null) : record("dead", reason, null);
  }
}
