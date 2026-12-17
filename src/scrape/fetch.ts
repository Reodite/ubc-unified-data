import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { readResponseBytes, RETRYABLE_HTTP_STATUSES } from "../core/response.ts";
import { assertExternalPath } from "./paths.ts";
import { signInTarget } from "./signin.ts";

interface RobotsRules {
  getCrawlDelay(agent: string): number | undefined;
  getSitemaps(): string[];
}

const robotsParser = createRequire(import.meta.url)("robots-parser") as (url: string, text: string) => RobotsRules;

/** The longest crawl delay a source can impose; a longer robots delay is capped. */
export const MAX_CRAWL_DELAY_SECONDS = 8;

/** A server asking for a longer wait than this is refused service, not retried inside a run. */
const MAX_RETRY_AFTER_MS = MAX_CRAWL_DELAY_SECONDS * 1000;

/** Settle a promise or reject with a timeout, so a stuck render cannot stall a source. */
async function withTimeout<T>(promise: Promise<T>, milliseconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("render timed out")), milliseconds);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Failed renders an origin may serve before its pages keep their plain fetch outcome. */
const RENDER_FAILURE_LIMIT = 3;

const PRIVATE_PATH =
  /^\/(?:wp-admin|wp-login\.php|admin|user|login|login_required|signin|logout|saml|idp|auth|Shibboleth\.sso)(?:\/|$)/i;
const PRIVATE_HOST = /^(?:authentication|shib|idp|cwl|sso|accounts|shibboleth)\./i;
const CACHE_HEADERS = ["content-type", "last-modified", "etag", "link", "x-wp-total", "x-wp-totalpages"];
const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-CA,en;q=0.9",
  "Cache-Control": "no-cache",
  Pragma: "no-cache",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Upgrade-Insecure-Requests": "1",
};
const BINARY_PATH =
  /\.(?:pdf|docx?|xlsx?|pptx?|key|odp|dvi|ps|eps|saveme|twb|twbx|zip|gz|tgz|bz2|xz|7z|rar|jar|class|png|jpe?g|gif|webp|bmp|ppm|pgm|pbm|pfm|exr|heic|tiff?|svg|ico|mp[34]|mpg|mpeg|mov|avi|m4a|wav|ogg|flac|webm|woff2?|ttf)$/i;

function nonArticleResponse(url: string, type = ""): boolean {
  return (
    BINARY_PATH.test(new URL(url).pathname) ||
    /^(?:image\/|audio\/|video\/|font\/|application\/(?:pdf|postscript|zip|octet-stream|vnd\.ms-|vnd\.openxmlformats-))/i.test(
      type,
    )
  );
}

export interface FetchResponse {
  url: string;
  requested_url: string;
  status: number;
  headers: Record<string, string>;
  body: string;
  retrieved_at: string;
}

interface CachedFailure {
  requested_url: string;
  url: string;
  status: number | null;
  retrieved_at: string;
  failure: {
    kind: FetchError["kind"];
    status: number | null;
    message: string;
  };
}

const PERMANENT_HTTP_STATUSES: ReadonlySet<number> = new Set([401, 403, 404, 410, 451]);
const FAILURE_KINDS: ReadonlySet<string> = new Set(["http", "access", "network", "invalid", "nonarticle", "signin"]);

function isCachedFailure(value: FetchResponse | CachedFailure): value is CachedFailure {
  return "failure" in value;
}

function renderTimedOut(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "TimeoutError" ||
    error.name === "AbortError" ||
    /render timed out|timed out after|ERR_TIMED_OUT|ETIMEDOUT/i.test(error.message)
  );
}

export class FetchError extends Error {
  constructor(
    message: string,
    readonly url: string,
    readonly status: number | null = null,
    readonly kind: "http" | "access" | "network" | "invalid" | "nonarticle" | "signin" = "http",
    readonly terminal = false,
  ) {
    super(message);
    this.name = "FetchError";
  }
}

/** Failures a browser retry can fix: access walls, rate limits, server errors and network faults. */
function escalates(error: unknown): boolean {
  if (!(error instanceof FetchError)) return false;
  if (error.kind === "signin" || error.kind === "nonarticle") return false;
  if (error.kind === "access" || error.kind === "network") return true;
  return error.status !== null && (error.status === 403 || error.status === 429 || error.status >= 500);
}

export function fetchDisposition(error: FetchError): "excluded" | "unavailable" | "failed" {
  if (error.kind === "nonarticle" || error.kind === "signin") return "excluded";
  if (error.kind === "access" || error.kind === "network" || (error.kind === "http" && error.status !== null))
    return "unavailable";
  // A redirect loop is a bounded, unreachable URL rather than a conversion bug.
  if (error.kind === "invalid" && /^Repeated or excessive redirects/.test(error.message)) return "unavailable";
  return "failed";
}

interface Policy {
  robots: ReturnType<typeof robotsParser>;
  minimum: number;
}

/** Accept public UBC HTTPS endpoints, excluding authentication and administration paths. */
export function publicUbcUrl(value: string, base?: string): string {
  const url = new URL(value, base);
  if (
    url.protocol !== "https:" ||
    (url.hostname !== "ubc.ca" && !url.hostname.endsWith(".ubc.ca")) ||
    url.username ||
    url.password ||
    url.port ||
    PRIVATE_HOST.test(url.hostname) ||
    PRIVATE_PATH.test(decodeURIComponent(url.pathname))
  ) {
    throw new FetchError(`Not a public UBC content endpoint: ${url.href}`, url.href, null, "access");
  }
  url.hash = "";
  return url.href;
}

/** Cache source responses with their original retrieval times and throttle each origin, including redirects/retries. */
export class FetchClient {
  private policies = new Map<string, Promise<Policy>>();
  private tails = new Map<string, Promise<void>>();
  private lastStart = new Map<string, number>();
  private requests = new Map<string, Promise<FetchResponse>>();
  private renderFailures = new Map<string, number>();
  private renderBlocked = new Set<string>();
  readonly journal: Array<{ url: string; status: number | null; retrieved_at: string; cached: boolean }> = [];

  constructor(
    readonly options: {
      cacheDir?: string;
      refresh?: boolean;
      minInterval?: number;
      timeout?: number;
      retries?: number;
      cacheMaxAge?: number;
      maxBytes?: number;
      blockedHosts?: string[];
      headers?: Record<string, string>;
      fetcher?: typeof fetch;
      /** Browser renderer used for pages on browser-scraped hosts. */
      renderer?: (url: string) => Promise<{ url: string; status: number; html: string }>;
      now?: () => number;
      sleep?: (milliseconds: number) => Promise<void>;
    } = {},
  ) {
    if (options.cacheDir) assertExternalPath(options.cacheDir);
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  private async sleep(milliseconds: number): Promise<void> {
    if (milliseconds <= 0) return;
    if (this.options.sleep) await this.options.sleep(milliseconds);
    else await new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  private async startRequest(origin: string, minimum: number, send: () => Promise<Response>): Promise<Response> {
    const previous = this.tails.get(origin) ?? Promise.resolve();
    let release!: () => void;
    this.tails.set(
      origin,
      new Promise<void>((resolve) => {
        release = resolve;
      }),
    );
    await previous;
    try {
      const last = this.lastStart.get(origin);
      if (last !== undefined) await this.sleep(last + minimum - this.now());
      this.lastStart.set(origin, this.now());
      return send();
    } finally {
      release();
    }
  }

  /**
   * Read a source's robots rules once per origin. The rules seed sitemap discovery and set a
   * capped crawl delay; a disallow rule never skips a page.
   */
  async policy(origin: string): Promise<Policy> {
    const normalized = new URL(publicUbcUrl(origin)).origin;
    let promise = this.policies.get(normalized);
    if (!promise) {
      promise = (async () => {
        let text = "";
        try {
          text = (await this.request(`${normalized}/robots.txt`, false, false)).body;
        } catch (error) {
          if (!(error instanceof FetchError) || ![404, 410].includes(error.status ?? 0)) throw error;
        }
        const robots = robotsParser(`${normalized}/robots.txt`, text);
        const delay = Math.min(robots.getCrawlDelay("ubc-data") ?? 0, MAX_CRAWL_DELAY_SECONDS) * 1000;
        return { robots, minimum: Math.max(this.options.minInterval ?? 500, delay) };
      })();
      this.policies.set(normalized, promise);
    }
    return promise;
  }

  /** Request a source resource such as a sitemap or a CMS API over HTTP. */
  async get(value: string): Promise<FetchResponse> {
    const url = publicUbcUrl(value);
    return this.shared(url, () => this.request(url, false));
  }

  /**
   * Fetch an article page over plain HTTP and escalate to the browser when the request itself
   * fails. A page that cannot be extracted after a successful request escalates in the collector.
   */
  async getPage(value: string): Promise<FetchResponse> {
    const url = publicUbcUrl(value);
    return this.shared(url, () => this.page(url));
  }

  /** True when a browser is available to retry a page that plain HTTP could not serve. */
  get renders(): boolean {
    return this.options.renderer !== undefined;
  }

  /** Render one page in the browser, for escalation after plain HTTP or a failed extraction. */
  async getRendered(value: string): Promise<FetchResponse> {
    if (!this.options.renderer) throw new Error("No browser renderer is configured for this run");
    const url = publicUbcUrl(value);
    const key = `rendered ${url}`;
    return this.shared(key, () => this.request(url, true));
  }

  /**
   * Join a request already in flight for the same URL. Settled responses leave the map: a whole
   * source can hold thousands of page bodies, and retaining them exhausts the heap.
   */
  private shared(key: string, make: () => Promise<FetchResponse>): Promise<FetchResponse> {
    const existing = this.requests.get(key);
    if (existing) return existing;
    const pending = make();
    this.requests.set(key, pending);
    void pending
      .catch(() => undefined)
      .finally(() => {
        if (this.requests.get(key) === pending) this.requests.delete(key);
      });
    return pending;
  }

  private async page(url: string): Promise<FetchResponse> {
    const origin = new URL(url).origin;
    try {
      // With a browser available, a 403 gets one plain attempt and then browser escalation.
      return await this.request(url, false, true, !this.renders);
    } catch (error) {
      if (error instanceof FetchError && error.terminal) throw error;
      if (!this.renders || !escalates(error)) throw error;
      // A host that keeps answering the browser with the same failure is down for this run; each
      // later page keeps its plain outcome instead of paying another render.
      if (this.renderBlocked.has(origin)) {
        if (error instanceof FetchError && PERMANENT_HTTP_STATUSES.has(error.status ?? 0))
          await this.storeFailure(url, error);
        throw error;
      }
      try {
        return await this.getRendered(url);
      } catch (rendered) {
        const failures = (this.renderFailures.get(origin) ?? 0) + 1;
        this.renderFailures.set(origin, failures);
        if (failures >= RENDER_FAILURE_LIMIT) this.renderBlocked.add(origin);
        // The page is unreachable by both tiers, so the plain failure describes it more precisely
        // than the renderer's own error does.
        const message = `${(error as Error).message}; browser escalation failed with ${(rendered as Error).message}`;
        if (error instanceof FetchError) throw new FetchError(message, error.url, error.status, error.kind);
        throw error;
      }
    }
  }

  async json<T = unknown>(url: string): Promise<{ response: FetchResponse; data: T }> {
    const response = await this.get(url);
    try {
      return { response, data: JSON.parse(response.body) as T };
    } catch {
      throw new FetchError(`Expected JSON: ${url}`, url, response.status, "invalid");
    }
  }

  private async cached(url: string): Promise<FetchResponse | CachedFailure | null> {
    if (!this.options.cacheDir || this.options.refresh) return null;
    try {
      const data = JSON.parse(await readFile(this.cachePath(url), "utf8")) as Record<string, unknown>;
      const age = this.now() - Date.parse(typeof data.retrieved_at === "string" ? data.retrieved_at : "");
      if (
        data.requested_url !== url ||
        typeof data.url !== "string" ||
        !Number.isFinite(age) ||
        age < 0 ||
        age > (this.options.cacheMaxAge ?? 86_400_000)
      )
        return null;
      if (data.failure !== undefined) {
        if (typeof data.failure !== "object" || data.failure === null) return null;
        const failure = data.failure as Record<string, unknown>;
        if (
          typeof failure.message !== "string" ||
          typeof failure.kind !== "string" ||
          !FAILURE_KINDS.has(failure.kind) ||
          (failure.status !== null && (typeof failure.status !== "number" || !Number.isInteger(failure.status)))
        )
          return null;
        return {
          requested_url: url,
          url: data.url,
          status: typeof data.status === "number" ? data.status : null,
          retrieved_at: String(data.retrieved_at),
          failure: {
            kind: failure.kind as FetchError["kind"],
            status: failure.status as number | null,
            message: failure.message,
          },
        };
      }
      if ((data.status !== 200 && data.status !== 404) || typeof data.body !== "string") return null;
      return {
        url: data.url,
        requested_url: url,
        status: data.status,
        headers: data.headers as Record<string, string>,
        body: data.body,
        retrieved_at: String(data.retrieved_at),
      };
    } catch {
      return null;
    }
  }

  private cachePath(url: string): string {
    return path.join(
      assertExternalPath(this.options.cacheDir!),
      `${createHash("sha256").update(url).digest("hex")}.json`,
    );
  }

  private async request(
    initial: string,
    render: boolean,
    loadPolicy = true,
    retryForbidden = true,
  ): Promise<FetchResponse> {
    let url = initial;
    const visited = new Set<string>();
    for (;;) {
      publicUbcUrl(url);
      const signIn = signInTarget(url);
      if (signIn) throw new FetchError(`Redirects to the CWL sign-in (${signIn})`, initial, null, "signin");
      if (this.options.blockedHosts?.includes(new URL(url).hostname))
        throw new FetchError(`Source host excluded from this run: ${url}`, url, null, "access");
      if (nonArticleResponse(url))
        throw new FetchError(`Linked binary resource, not an HTML prose article: ${url}`, url, null, "nonarticle");
      if (visited.has(url) || visited.size >= 10)
        throw new FetchError(`Repeated or excessive redirects: ${initial}`, url, null, "invalid");
      visited.add(url);
      const origin = new URL(url).origin;
      const policy = loadPolicy ? await this.policy(origin) : null;
      // A rendering request must reach the browser; a cached plain response cannot satisfy it.
      const cache = await this.cached(url);
      if (cache && isCachedFailure(cache)) {
        this.journal.push({ url, status: cache.failure.status, retrieved_at: cache.retrieved_at, cached: true });
        throw new FetchError(cache.failure.message, cache.url, cache.failure.status, cache.failure.kind, true);
      }
      if (!render && cache) {
        publicUbcUrl(cache.url);
        if (this.options.blockedHosts?.includes(new URL(cache.url).hostname))
          throw new FetchError(
            `Cached redirect host is excluded from this run: ${cache.url}`,
            cache.url,
            null,
            "access",
          );
        if (nonArticleResponse(cache.url, cache.headers["content-type"]))
          throw new FetchError(
            `Cached destination is a binary resource, not prose: ${cache.url}`,
            cache.url,
            null,
            "nonarticle",
          );
        this.journal.push({ url, status: cache.status, retrieved_at: cache.retrieved_at, cached: true });
        // A cached miss answers with the same status a live request would, so callers keep their
        // existing disposition and no page is attempted twice.
        if (cache.status !== 200) throw new FetchError(`HTTP ${cache.status}: ${url}`, cache.url, cache.status);
        return { ...cache, requested_url: initial };
      }
      if (render) return await this.render(url, initial);
      let response: Response | undefined;
      for (let attempt = 0; attempt <= (this.options.retries ?? 2); attempt++) {
        try {
          response = await this.startRequest(origin, policy?.minimum ?? this.options.minInterval ?? 500, () =>
            (this.options.fetcher ?? fetch)(url, {
              headers: { ...BROWSER_HEADERS, ...this.options.headers },
              redirect: "manual",
              signal: AbortSignal.timeout(this.options.timeout ?? 30_000),
            }),
          );
        } catch (error) {
          // A timeout or refused connection does not improve on a second plain attempt; the
          // caller escalates to the browser once instead of spending another timeout here.
          this.journal.push({ url, status: null, retrieved_at: new Date(this.now()).toISOString(), cached: false });
          throw new FetchError(
            error instanceof Error ? `${error.message}${error.cause ? `: ${String(error.cause)}` : ""}` : String(error),
            url,
            null,
            "network",
          );
        }
        this.journal.push({
          url,
          status: response.status,
          retrieved_at: new Date(this.now()).toISOString(),
          cached: false,
        });
        const retryable = RETRYABLE_HTTP_STATUSES.has(response.status) || (response.status === 403 && retryForbidden);
        if (!retryable || attempt >= (this.options.retries ?? 2)) break;
        const header = response.headers.get("retry-after");
        const numeric = header === null ? NaN : Number(header);
        const delay = Number.isFinite(numeric) ? numeric * 1000 : header ? Date.parse(header) - this.now() : NaN;
        await response.body?.cancel();
        // A host that asks for an hour's wait is refusing service for this run; retrying inside the
        // run would hold the page and the source's queue for that whole time.
        if (Number.isFinite(delay) && delay > MAX_RETRY_AFTER_MS) break;
        await this.sleep(Number.isFinite(delay) ? Math.max(0, delay) : 1000 * 2 ** attempt);
      }
      if (!response) throw new FetchError(`No response: ${url}`, url, null, "network");
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        await response.body?.cancel();
        if (!location) throw new FetchError(`Redirect without Location: ${url}`, url, response.status, "invalid");
        const redirectSignIn = signInTarget(new URL(location, url).href);
        if (redirectSignIn)
          throw new FetchError(`Redirects to the CWL sign-in (${redirectSignIn})`, initial, response.status, "signin");
        url = publicUbcUrl(location, url);
        continue;
      }
      if (response.status !== 200) {
        await response.body?.cancel();
        // A 404 is the host's final answer, and a slow host spends its whole budget re-requesting
        // the dead URLs its own inventory already records. The cache holds the answer for the
        // normal cache window; transient failures still reach the host on every run.
        if (response.status === 404) {
          await this.store(
            {
              url,
              requested_url: initial,
              status: 404,
              headers: { "content-type": response.headers.get("content-type") ?? "" },
              body: "",
              retrieved_at: new Date(this.now()).toISOString(),
            },
            initial,
          );
        }
        throw new FetchError(`HTTP ${response.status}: ${url}`, url, response.status);
      }
      if (nonArticleResponse(url, response.headers.get("content-type") ?? "")) {
        await response.body?.cancel();
        throw new FetchError(`Non-HTML binary response: ${url}`, url, 200, "nonarticle");
      }
      const maximum = this.options.maxBytes ?? 25_000_000;
      const bytes = await readResponseBytes(response, (size) => {
        if (size > maximum)
          throw new FetchError(`Response exceeds explicit ${maximum}-byte limit: ${url}`, url, 200, "invalid");
      });
      const result: FetchResponse = {
        url,
        requested_url: initial,
        status: 200,
        headers: Object.fromEntries(
          CACHE_HEADERS.flatMap((key) => {
            const value = response!.headers.get(key);
            return value === null ? [] : [[key, value]];
          }),
        ),
        body: bytes.toString("utf8"),
        retrieved_at: new Date(this.now()).toISOString(),
      };
      await this.store(result, initial);
      return result;
    }
  }

  private async writeCache(initial: string, result: FetchResponse | CachedFailure): Promise<void> {
    if (!this.options.cacheDir) return;
    await mkdir(assertExternalPath(this.options.cacheDir), { recursive: true, mode: 0o700 });
    await writeFile(this.cachePath(initial), JSON.stringify(result), { mode: 0o600 });
    if (result.url !== initial) {
      await writeFile(this.cachePath(result.url), JSON.stringify({ ...result, requested_url: result.url }), {
        mode: 0o600,
      });
    }
  }

  private async store(result: FetchResponse, initial: string): Promise<void> {
    await this.writeCache(initial, result);
  }

  private async storeFailure(initial: string, error: FetchError): Promise<void> {
    if (!this.options.cacheDir) return;
    if (!PERMANENT_HTTP_STATUSES.has(error.status ?? 0) && error.kind !== "network") return;
    const result: CachedFailure = {
      requested_url: initial,
      url: error.url,
      status: error.status,
      retrieved_at: new Date(this.now()).toISOString(),
      failure: { kind: error.kind, status: error.status, message: error.message },
    };
    await this.writeCache(initial, result);
  }

  /** Render a page in the browser; page-specific timeouts and permanent HTTP failures are cached. */
  private async render(url: string, initial: string): Promise<FetchResponse> {
    let rendered: { url: string; status: number; html: string };
    try {
      // A renderer that never settles would hold the source's queue forever, so the browser call
      // gets the same timeout as a plain request.
      rendered = await withTimeout(this.options.renderer!(url), this.options.timeout ?? 30_000);
    } catch (error) {
      const failure = new FetchError(
        `Rendered fetch failed: ${error instanceof Error ? error.message : String(error)}`,
        url,
        null,
        renderTimedOut(error) ? "network" : "invalid",
      );
      if (failure.kind === "network") await this.storeFailure(initial, failure);
      throw failure;
    }
    const finalUrl = publicUbcUrl(rendered.url);
    if (rendered.status !== 200) {
      const failure = new FetchError(`Rendered HTTP ${rendered.status}: ${finalUrl}`, finalUrl, rendered.status);
      if (PERMANENT_HTTP_STATUSES.has(rendered.status)) await this.storeFailure(initial, failure);
      throw failure;
    }
    if (nonArticleResponse(finalUrl, "text/html"))
      throw new FetchError(`Rendered destination is not prose: ${finalUrl}`, finalUrl, 200, "nonarticle");
    const retrievedAt = new Date(this.now()).toISOString();
    const result: FetchResponse = {
      url: finalUrl,
      requested_url: initial,
      status: rendered.status,
      headers: { "content-type": "text/html; charset=utf-8", "x-ubc-renderer": "stealthpanda" },
      body: rendered.html,
      retrieved_at: retrievedAt,
    };
    this.journal.push({ url: finalUrl, status: rendered.status, retrieved_at: retrievedAt, cached: false });
    await this.store(result, initial);
    return result;
  }
}
