import { describe, expect, it } from "vitest";
import { ProseClient } from "./client.ts";
import { collectLiveSource, extractionDisposition } from "./collect.ts";
import { AccessInterstitialError, NoProseError } from "./html.ts";
import type { ProseSource } from "./model.ts";

const source: ProseSource = {
  key: "example",
  title: "Public student guidance",
  host: "example.ubc.ca",
  campus: "vancouver",
  strategy: "sitemap",
  sitemaps: ["https://example.ubc.ca/sitemap.xml"],
  selectors: ["main"],
  scope: (url) => (new URL(url).pathname.startsWith("/staff/") ? "Staff-only section." : null),
};
function client(handler: (url: URL) => Response): ProseClient {
  return new ProseClient({
    minInterval: 0,
    retries: 0,
    fetcher: (async (input) => {
      const url = new URL(String(input));
      return url.pathname === "/robots.txt" ? new Response("") : handler(url);
    }) as typeof fetch,
  });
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

describe("exhaustive article collection", () => {
  it("follows articles missing from the sitemap and records scope exclusions", async () => {
    const requested: string[] = [];
    const result = await collectLiveSource(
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
    const auto: ProseSource = { ...source, key: "auto", strategy: "auto" };
    const result = await collectLiveSource(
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
    const advertised: ProseSource = {
      ...source,
      sitemaps: ["https://example.ubc.ca/sitemap.xml", "https://example.ubc.ca/news-sitemap.xml"],
    };
    const result = await collectLiveSource(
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
    const result = await collectLiveSource(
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
    const result = await collectLiveSource(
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
    const result = await collectLiveSource(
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

  it("records a page without a prose container as no_prose and keeps processing", async () => {
    const result = await collectLiveSource(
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
    const result = await collectLiveSource(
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
    const auto: ProseSource = { ...source, key: "auto", strategy: "auto" };
    const result = await collectLiveSource(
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
