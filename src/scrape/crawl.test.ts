import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  collectedEarlier,
  collectHost,
  deferredEarlier,
  extractionDisposition,
  paginationStub,
  uncollectedFirst,
} from "./crawl.ts";
import { FetchClient } from "./fetch.ts";
import { AccessInterstitialError, NoProseError } from "./html.ts";
import { documentId, type HostSource } from "./model.ts";
import { writeHost } from "./write.ts";

const source: HostSource = {
  title: "Public student guidance",
  host: "example.ubc.ca",
  campus: "vancouver",
  strategy: "sitemap",
  sitemaps: ["https://example.ubc.ca/sitemap.xml"],
  selectors: ["main"],
  scope: (url) => (new URL(url).pathname.startsWith("/staff/") ? "Staff-only section." : null),
};
function fetcher(handler: (url: URL) => Response): typeof fetch {
  return (async (input) => {
    const url = new URL(String(input));
    return url.pathname === "/robots.txt" ? new Response("") : handler(url);
  }) as typeof fetch;
}
function client(handler: (url: URL) => Response): FetchClient {
  return new FetchClient({ minInterval: 0, retries: 0, fetcher: fetcher(handler) });
}
const page = (title: string, body: string, canonical?: string) =>
  new Response(
    `<html><head><title>${title}</title>${canonical ? `<link rel="canonical" href="${canonical}">` : ""}</head><body><main><h1>${title}</h1>${body}</main></body></html>`,
  );

describe("article failure classification", () => {
  it("treats bounded request timeouts as unavailable rather than partial extraction", () => {
    expect(extractionDisposition(new DOMException("The operation was aborted due to timeout", "TimeoutError"))).toBe(
      "unavailable",
    );
    expect(extractionDisposition(new NoProseError("No recognized prose container"))).toBe("no_prose");
    expect(extractionDisposition(new AccessInterstitialError("Access interstitial"))).toBe("unavailable");
    expect(extractionDisposition(new Error("Unexpected parser failure"))).toBe("failed");
  });
});

describe("site names", () => {
  const root = {
    ...source,
    strategy: "links" as const,
    sitemaps: undefined,
    roots: ["https://example.ubc.ca/"],
    scope: () => null,
  };

  it("reads the site name from the declared root's title", async () => {
    const result = await collectHost(
      root,
      client(() => page("Home Page | Department of Examples", "<p>We teach examples to students.</p>")),
    );
    expect(result.site_name).toBe("Department of Examples");
  });

  it("leaves the name unset when the root title names no site", async () => {
    const result = await collectHost(
      root,
      client(() => page("Home Page", "<p>We teach examples to students.</p>")),
    );
    expect(result.site_name ?? null).toBeNull();
  });
});

describe("pagination tails", () => {
  const listing = (links: string) => new Response(`<html><body><main></main>${links}</body></html>`);
  const browseSource: HostSource = {
    ...source,
    strategy: "links",
    sitemaps: undefined,
    roots: ["https://example.ubc.ca/browse/A/9000"],
    scope: () => null,
  };

  it("stops at a page whose only links are the page either side of it", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      browseSource,
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/browse/A/9000")
          return listing('<a href="/browse/A/8999">previous</a><a href="/browse/A/9001">next</a>');
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(requested).toContain("/browse/A/9000");
    expect(requested).not.toContain("/browse/A/9001");
    expect(requested).not.toContain("/browse/A/8999");
    expect(result.inventory.map((entry) => entry.url)).not.toContain("https://example.ubc.ca/browse/A/9001");
  });

  it("stops at a listing page that links to other pages of the same listing", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      browseSource,
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/browse/A/9000")
          return listing('<a href="/browse/A/1">A</a><a href="/browse/A/2">B</a><a href="/browse/A/3">C</a>');
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(requested.filter((pathname) => pathname !== "/browse/A/9000")).toEqual([]);
    expect(result.inventory.map((entry) => entry.url)).toEqual(["https://example.ubc.ca/browse/A/9000"]);
  });

  it("records a page that repeats only its pagination as no_prose", async () => {
    expect(
      paginationStub(
        "Page 184 of 7, 686 entries total\n\n\u00a0[Previous page](https://example.ubc.ca/browse/A/183)\n\n[1](https://example.ubc.ca/browse/A/1)[2](https://example.ubc.ca/browse/A/2)\n\n[Next page](https://example.ubc.ca/browse/A/185)\n\n---\n\n---",
        "https://example.ubc.ca/browse/A/184",
      ),
    ).toBe(true);
    expect(
      paginationStub(
        "Page 4 of 8, 728 entries total\n\n[Previous page](https://example.ubc.ca/browse/M/3)\n\n[men in sheepskin coats](https://example.ubc.ca/dchp2/entries/men)",
        "https://example.ubc.ca/browse/M/4",
      ),
    ).toBe(false);
    expect(paginationStub("Muskrat houses were built of woven reeds.", "https://example.ubc.ca/a")).toBe(false);
  });

  it("does not store a page past the end of a listing as an article", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      browseSource,
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/browse/A/9000")
          return page(
            "Entries starting with A",
            '<p>Page 184 of 8, 728 entries total</p><a href="/browse/A/8999">Previous page</a><a href="/browse/A/9001">Next page</a>',
          );
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(requested.filter((pathname) => pathname !== "/browse/A/9000")).toEqual([]);
    expect(result.articles).toHaveLength(0);
    expect(result.inventory[0]!.status).toBe("no_prose");
  });

  it("does not queue a page past the last page a listing declares", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      { ...browseSource, roots: ["https://example.ubc.ca/browse/A/4"] },
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/browse/A/4")
          return page(
            "Entries starting with A",
            '<p>Page 4 of 5, 90 entries total</p><a href="/dchp2/entries/muskrat">muskrat</a><a href="/browse/A/5">Next page</a><a href="/browse/A/6">Next page</a>',
          );
        if (url.pathname === "/browse/A/5")
          return page(
            "Entries starting with A",
            '<p>Page 5 of 5, 90 entries total</p><a href="/browse/A/4">Previous page</a>',
          );
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(requested).toContain("/browse/A/5");
    expect(requested).not.toContain("/browse/A/6");
    expect(result.inventory.map((entry) => entry.url)).not.toContain("https://example.ubc.ca/browse/A/6");
  });

  it("still follows a listing that links to an article", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      browseSource,
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/browse/A/9000")
          return listing('<a href="/browse/A/9001">next</a><a href="/guide">Guide</a>');
        if (url.pathname === "/guide") return page("Guide", "<p>Full explanation of the rules.</p>");
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(requested).toContain("/guide");
    expect(result.articles).toHaveLength(1);
  });
});

describe("exhaustive article collection", () => {
  it("follows articles missing from the sitemap and records scope exclusions", async () => {
    const requested: string[] = [];
    const result = await collectHost(
      source,
      client((url) => {
        requested.push(url.pathname);
        if (url.pathname === "/sitemap.xml")
          return new Response(
            `<urlset><url><loc>https://example.ubc.ca/first</loc></url><url><loc>https://example.ubc.ca/staff/private</loc></url></urlset>`,
          );
        if (url.pathname === "/") return page("Home", '<p>Landing page.</p><a href="/third">Third guide</a>');
        if (url.pathname === "/first")
          return page("First", '<p>Full explanation.</p><a href="/second">Second guide</a>');
        if (url.pathname === "/second")
          return page("Second", '<p>Additional conditions.</p><a href="/first">Earlier guide</a>');
        if (url.pathname === "/third") return page("Third", "<p>Only the landing page links here.</p>");
        throw new Error(`Unexpected URL: ${url.href}`);
      }),
    );
    expect(result.discoveryErrors).toEqual([]);
    expect(result.articles).toHaveLength(3);
    expect(result.inventory).toHaveLength(4);
    expect(result.inventory.find((entry) => entry.url.includes("/staff/"))?.status).toBe("excluded");
    expect(requested).toContain("/");
    expect(requested).not.toContain("/staff/private");
  });

  it("merges every discovery strategy and notes absent optional CMS APIs", async () => {
    const auto: HostSource = { ...source, strategy: "auto" };
    const result = await collectHost(
      auto,
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(`<urlset><url><loc>https://example.ubc.ca/first</loc></url></urlset>`);
        if (url.pathname === "/first") return page("First", "<p>Usable public instructions.</p>");
        return new Response(null, { status: 404 });
      }),
    );
    expect(result.discoveryErrors).toEqual([]);
    expect(result.discoveryNotes.filter((note) => note.includes("Optional discovery endpoint"))).toHaveLength(2);
    expect(result.articles).toHaveLength(1);
  });

  it("treats a stale advertised sitemap as optional discovery", async () => {
    const advertised: HostSource = {
      ...source,
      sitemaps: ["https://example.ubc.ca/sitemap.xml", "https://example.ubc.ca/news-sitemap.xml"],
    };
    const result = await collectHost(
      advertised,
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(`<urlset><url><loc>https://example.ubc.ca/first</loc></url></urlset>`);
        if (url.pathname === "/first") return page("First", "<p>Usable public instructions.</p>");
        return new Response(null, { status: 404 });
      }),
    );
    expect(result.discoveryErrors).toEqual([]);
    expect(result.articles).toHaveLength(1);
    expect(result.discoveryNotes.some((note) => note.includes("news-sitemap.xml"))).toBe(true);
  });

  it("records an inaccessible URL instead of dropping it", async () => {
    const result = await collectHost(
      source,
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(`<urlset><url><loc>https://example.ubc.ca/missing</loc></url></urlset>`);
        return new Response(null, { status: 404 });
      }),
    );
    expect(result.articles).toEqual([]);
    expect(result.inventory).toEqual([
      expect.objectContaining({ status: "unavailable", http_status: 404, reason: expect.stringContaining("404") }),
    ]);
  });

  it("deduplicates canonical aliases without losing inventory provenance", async () => {
    const result = await collectHost(
      source,
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(
            `<urlset><url><loc>https://example.ubc.ca/alias</loc></url><url><loc>https://example.ubc.ca/canonical</loc></url></urlset>`,
          );
        return page("Guide", "<p>Same canonical instructions.</p>", "https://example.ubc.ca/canonical");
      }),
    );
    expect(result.articles).toHaveLength(1);
    expect(result.inventory.map((entry) => entry.status)).toEqual(["collected", "duplicate"]);
    expect(result.inventory[0]!.article_id).toBe(result.inventory[1]!.article_id);
  });

  it("stops at the declared inventory when link following is disabled", async () => {
    const result = await collectHost(
      { ...source, followLinks: false },
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(`<urlset><url><loc>https://example.ubc.ca/first</loc></url></urlset>`);
        return page("First", '<p>Full explanation.</p><a href="/second">Second guide</a>');
      }),
    );
    expect(result.articles).toHaveLength(1);
    expect(result.inventory).toHaveLength(1);
  });

  it("keeps a site in scope when its declared root redirects to another host", async () => {
    const result = await collectHost(
      source,
      client((url) => {
        if (url.pathname === "/sitemap.xml") return new Response(null, { status: 404 });
        if (url.hostname === "example.ubc.ca" && url.pathname === "/")
          return new Response(null, { status: 302, headers: { location: "https://renamed.ubc.ca/hub/" } });
        if (url.hostname === "renamed.ubc.ca" && url.pathname === "/hub/")
          return page("Hub", '<p>Moved guidance.</p><a href="/hub/guide">Guide</a>');
        if (url.hostname === "renamed.ubc.ca" && url.pathname === "/hub/guide")
          return page("Guide", "<p>Followed guide body.</p>");
        return new Response(null, { status: 404 });
      }),
    );
    expect(result.articles.map((article) => article.title)).toContain("Guide");
    expect(result.inventory.find((entry) => entry.url === "https://renamed.ubc.ca/hub/guide")?.status).toBe(
      "collected",
    );
  });

  it("defers the rest of a source that reaches its crawl budget", async () => {
    const result = await collectHost(
      source,
      client((url) =>
        url.pathname === "/sitemap.xml"
          ? new Response(
              `<urlset><url><loc>https://example.ubc.ca/a</loc></url><url><loc>https://example.ubc.ca/b</loc></url><url><loc>https://example.ubc.ca/c</loc></url></urlset>`,
            )
          : new Response(`<html><body><main><h1>Guide</h1><p>${"Body. ".repeat(60)}</p></main></body></html>`),
      ),
      () => {},
      { pages: 1, milliseconds: 60_000 },
    );
    expect(result.articles).toHaveLength(1);
    expect(result.inventory.filter((entry) => entry.status === "deferred")).toHaveLength(2);
    expect(result.budget?.limit_pages).toBe(1);
  });

  it("records a text page without a prose container instead of rendering it", async () => {
    const rendered = vi.fn(async (url: string) => ({ url, status: 200, html: "<html><body></body></html>" }));
    const base = client((url) =>
      url.pathname === "/sitemap.xml"
        ? new Response(`<urlset><url><loc>https://example.ubc.ca/calculator</loc></url></urlset>`)
        : new Response(
            `<html><head><title>Calculator</title></head><body><div class=tool>${"Enter values. ".repeat(20)}</div></body></html>`,
          ),
    );
    const result = await collectHost(
      source,
      new FetchClient({
        minInterval: 0,
        retries: 0,
        renderer: rendered,
        fetcher: (base as unknown as { options: { fetcher: typeof fetch } }).options.fetcher,
      }),
    );
    expect(rendered).not.toHaveBeenCalled();
    expect(result.inventory.map((entry) => entry.status)).toEqual(["no_prose"]);
  });

  it("renders a page whose plain body has no prose container", async () => {
    const rendered = vi.fn(async (url: string) => ({
      url,
      status: 200,
      html: `<html><head><title>Guide</title></head><body><main><h1>Guide</h1><p>${"Rendered instructions. ".repeat(20)}</p></main></body></html>`,
    }));
    const base = client((url) =>
      url.pathname === "/sitemap.xml"
        ? new Response(`<urlset><url><loc>https://example.ubc.ca/app</loc></url></urlset>`)
        : new Response("<html><body><div id=root></div><script>app()</script></body></html>"),
    );
    const result = await collectHost(
      source,
      new FetchClient({
        minInterval: 0,
        retries: 0,
        renderer: rendered,
        fetcher: (base as unknown as { options: { fetcher: typeof fetch } }).options.fetcher,
      }),
    );
    expect(rendered).toHaveBeenCalled();
    expect(result.articles.map((article) => article.title)).toContain("Guide");
    expect(result.inventory.every((entry) => entry.status === "collected")).toBe(true);
  });

  it("records failed browser escalations for shell pages as unavailable", async () => {
    const rendered = vi.fn(async (_url: string) => {
      throw new Error("render timed out");
    });
    const base = client((url) =>
      url.pathname === "/sitemap.xml"
        ? new Response(
            `<urlset>${[1, 2, 3, 4, 5].map((id) => `<url><loc>https://example.ubc.ca/app${id}</loc></url>`).join("")}</urlset>`,
          )
        : new Response("<html><body><div id=root></div><script>app()</script></body></html>"),
    );
    const result = await collectHost(
      source,
      new FetchClient({
        minInterval: 0,
        retries: 0,
        renderer: rendered,
        fetcher: (base as unknown as { options: { fetcher: typeof fetch } }).options.fetcher,
      }),
    );
    expect(rendered).toHaveBeenCalledTimes(5);
    expect(result.articles).toEqual([]);
    expect(result.inventory).toHaveLength(5);
    expect(result.inventory.map((entry) => entry.status)).toEqual(Array(5).fill("unavailable"));
    expect(result.inventory[0]!.reason).toContain("render timed out");
  });

  it("records a page without a prose container as no_prose and keeps processing", async () => {
    const result = await collectHost(
      source,
      client((url) => {
        if (url.pathname === "/sitemap.xml")
          return new Response(
            `<urlset><url><loc>https://example.ubc.ca/broken</loc></url><url><loc>https://example.ubc.ca/good</loc></url></urlset>`,
          );
        return url.pathname === "/broken"
          ? new Response("<title>Missing template</title><div>No recognized container</div>")
          : page("Good", "<p>Usable public instructions.</p>");
      }),
    );
    expect(result.articles).toHaveLength(1);
    expect(result.inventory.find((entry) => entry.url.endsWith("broken"))?.status).toBe("no_prose");
    expect(result.inventory.find((entry) => entry.url.endsWith("good"))?.status).toBe("collected");
  });

  it("records a moved host without fetching the replacement site twice", async () => {
    let requested = 0;
    const result = await collectHost(
      { ...source, retired: "Site relocated to https://canonical.ubc.ca/; content is collected under that host." },
      client(() => {
        requested++;
        return page("Moved", "<p>Should not be fetched.</p>");
      }),
    );
    expect(requested).toBe(0);
    expect(result.articles).toEqual([]);
    expect(result.discoveryErrors).toEqual([]);
    expect(result.inventory.map((entry) => entry.status)).toEqual(["excluded"]);
    expect(result.discoveryNotes[0]).toContain("relocated");
  });

  it("notes unpublished WordPress collections instead of failing discovery", async () => {
    const auto: HostSource = { ...source, strategy: "auto" };
    const result = await collectHost(
      auto,
      client((url) => {
        if (url.pathname === "/sitemap.xml") return new Response(null, { status: 404 });
        if (url.pathname === "/wp-json/wp/v2/types")
          return new Response(JSON.stringify({ page: { rest_base: "pages", rest_namespace: "wp/v2" } }));
        if (url.pathname === "/wp-json/wp/v2/pages") return new Response(null, { status: 401 });
        if (url.pathname === "/jsonapi") return new Response(null, { status: 404 });
        return new Response(null, { status: 404 });
      }),
    );
    expect(result.discoveryErrors).toEqual([]);
    expect(result.discoveryNotes.some((note) => note.includes("HTTP 401"))).toBe(true);
  });
});

describe("resuming from the earlier inventory", () => {
  it("reads collected URLs and orders uncollected pages first", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "prose-resume-"));
    try {
      await writeHost(
        source,
        {
          source: source.host,
          articles: [],
          inventory: [
            {
              url: "https://example.ubc.ca/old",
              discovered_by: ["https://example.ubc.ca/sitemap.xml"],
              source_modified_at: null,
              status: "collected",
              reason: null,
              article_id: documentId(source.host, "https://example.ubc.ca/old"),
            },
            {
              url: "https://example.ubc.ca/queued",
              discovered_by: ["https://example.ubc.ca/sitemap.xml"],
              source_modified_at: null,
              status: "deferred",
              reason: "Per-source crawl budget reached before this URL was fetched; a later run continues here.",
              article_id: null,
            },
          ],
          discoveryErrors: [],
          discoveryNotes: [],
        },
        root,
      );
      const collected = await collectedEarlier(source, root);
      expect([...collected]).toEqual(["https://example.ubc.ca/old"]);
      expect(await deferredEarlier(source, root)).toEqual(["https://example.ubc.ca/queued"]);
      const queue = [
        { url: "https://example.ubc.ca/old" },
        { url: "https://example.ubc.ca/queued" },
        { url: "https://example.ubc.ca/new" },
      ];
      expect(uncollectedFirst(queue, collected).map((entry) => entry.url)).toEqual([
        "https://example.ubc.ca/queued",
        "https://example.ubc.ca/new",
        "https://example.ubc.ca/old",
      ]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
