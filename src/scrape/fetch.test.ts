import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ROOT } from "../core/output.ts";
import { FetchClient, fetchDisposition, publicUbcUrl, type FetchError } from "./fetch.ts";
import { EXTERNAL_BOUNDARY } from "./paths.ts";

const temporary: string[] = [];
afterEach(async () => {
  await Promise.all(temporary.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

function clock() {
  let milliseconds = 0;
  return {
    now: () => milliseconds,
    sleep: async (delay: number) => {
      milliseconds += delay;
    },
  };
}

function fetcher(handler: (url: string) => Response | Promise<Response>): typeof fetch {
  return (async (input) => handler(String(input))) as typeof fetch;
}

describe("public UBC prose requests", () => {
  it("rejects repository-local response caches before acquisition", () => {
    let requested = false;
    expect(
      () =>
        new FetchClient({
          cacheDir: path.join(ROOT, ".cache/prose"),
          fetcher: fetcher(() => {
            requested = true;
            return new Response("unexpected");
          }),
        }),
    ).toThrow(/external/);
    expect(requested).toBe(false);
  });
  it.each([
    "http://science.ubc.ca/students",
    "https://evil.example/students",
    "https://ubc.ca.evil.example/",
    "https://name:secret@science.ubc.ca/",
    "https://science.ubc.ca:8443/",
    "https://science.ubc.ca/wp-admin/",
    "https://science.ubc.ca/wp%2dadmin/",
    "https://authentication.ubc.ca/login",
    "https://science.ubc.ca/login_required?destination=private",
    "https://science.ubc.ca/user/1",
  ])("rejects non-public endpoint %s", (url) => {
    expect(() => publicUbcUrl(url)).toThrow();
  });

  it("retains ordinary public instructions about accounts", () => {
    expect(publicUbcUrl("/students/how-to-log-in#steps", "https://science.ubc.ca")).toBe(
      "https://science.ubc.ca/students/how-to-log-in",
    );
  });

  it("caps a long robots crawl delay at eight seconds", async () => {
    const time = clock();
    const calls: Array<{ url: string; time: number }> = [];
    const client = new FetchClient({
      ...time,
      minInterval: 0,
      fetcher: fetcher((url) => {
        calls.push({ url, time: time.now() });
        return new Response(url.endsWith("robots.txt") ? "User-agent: *\nCrawl-delay: 10\n" : "article");
      }),
    });
    await Promise.all([client.get("https://science.ubc.ca/a"), client.get("https://science.ubc.ca/b")]);
    expect(calls.map((call) => call.time)).toEqual([0, 8000, 16000]);
  });

  it("requests a page that robots.txt disallows", async () => {
    const calls: string[] = [];
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => {
        calls.push(url);
        return url.endsWith("robots.txt")
          ? new Response("User-agent: *\nDisallow: /restricted/\n")
          : new Response("article");
      }),
    });
    expect((await client.get("https://science.ubc.ca/restricted/guide")).body).toBe("article");
    expect(calls).toEqual(["https://science.ubc.ca/robots.txt", "https://science.ubc.ca/restricted/guide"]);
  });

  it("rejects redirects to authentication without contacting that host", async () => {
    const calls: string[] = [];
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => {
        calls.push(url);
        return url.endsWith("robots.txt")
          ? new Response("")
          : new Response(null, { status: 302, headers: { location: "https://authentication.ubc.ca/login" } });
      }),
    });
    await expect(client.get("https://science.ubc.ca/guide")).rejects.toThrow("Redirects to the CWL sign-in");
    expect(calls).toHaveLength(2);
  });

  it("uses one plain request for a forbidden page before browser escalation", async () => {
    let plain = 0;
    const rendered = vi.fn(async (url: string) => ({
      url,
      status: 200,
      html: "<html><body><main><p>Rendered guidance.</p></main></body></html>",
    }));
    const client = new FetchClient({
      minInterval: 0,
      retries: 2,
      sleep: async () => {},
      renderer: rendered,
      fetcher: fetcher((url) => {
        if (url.endsWith("robots.txt")) return new Response("");
        plain++;
        return new Response(null, { status: 403 });
      }),
    });
    const page = await client.getPage("https://science.ubc.ca/blocked");
    expect(plain).toBe(1);
    expect(rendered).toHaveBeenCalledTimes(1);
    expect(page.body).toContain("Rendered guidance.");
  });

  it("escalates a failed plain request to the browser and serves the rendered page", async () => {
    const rendered = vi.fn(async (url: string) => ({
      url,
      status: 200,
      html: `<html><body><main><p>${"Rendered guidance. ".repeat(20)}</p></main></body></html>`,
    }));
    const client = new FetchClient({
      minInterval: 0,
      retries: 0,
      renderer: rendered,
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(null, { status: 403 }))),
    });
    const page = await client.getPage("https://science.ubc.ca/blocked");
    expect(rendered).toHaveBeenCalledTimes(1);
    expect(rendered).toHaveBeenCalledWith("https://science.ubc.ca/blocked");
    expect(page.body).toContain("Rendered guidance.");
  });

  it("spends one plain attempt on a timed-out page before the browser", async () => {
    let plain = 0;
    const rendered = vi.fn(async (url: string) => ({
      url,
      status: 200,
      html: "<html><body><main><p>rendered</p></main></body></html>",
    }));
    const client = new FetchClient({
      minInterval: 0,
      renderer: rendered,
      fetcher: fetcher((url) => {
        if (url.endsWith("robots.txt")) return new Response("");
        plain++;
        throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
      }),
    });
    const page = await client.getPage("https://commons.allard.ubc.ca/slow");
    expect(plain).toBe(1);
    expect(rendered).toHaveBeenCalledTimes(1);
    expect(page.body).toContain("rendered");
  });

  it("keeps trying plain HTTP on later pages after a timeout", async () => {
    let plain = 0;
    const rendered = vi.fn(async (url: string) => ({
      url,
      status: 200,
      html: "<html><body><main><p>rendered</p></main></body></html>",
    }));
    const client = new FetchClient({
      minInterval: 0,
      renderer: rendered,
      fetcher: fetcher((url) => {
        if (url.endsWith("robots.txt")) return new Response("");
        plain++;
        throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
      }),
    });
    for (const name of ["a", "b", "c", "d"]) await client.getPage(`https://commons.allard.ubc.ca/${name}`);
    expect(plain).toBe(4);
    expect(rendered).toHaveBeenCalledTimes(4);
  });

  it("fails a page instead of waiting forever on a stuck renderer", async () => {
    const client = new FetchClient({
      minInterval: 0,
      retries: 0,
      timeout: 20,
      renderer: () => new Promise(() => {}),
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(null, { status: 503 }))),
    });
    await expect(client.getPage("https://english.ubc.ca/stuck")).rejects.toBeInstanceOf(Error);
  });

  it("stops rendering an origin after repeated browser failures", async () => {
    let rendered = 0;
    const client = new FetchClient({
      minInterval: 0,
      sleep: async () => {},
      renderer: async (url: string) => {
        rendered++;
        return { url, status: 503, html: "" };
      },
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(null, { status: 503 }))),
    });
    for (const name of ["a", "b", "c", "d", "e"]) {
      await expect(client.getPage(`https://english.ubc.ca/${name}`)).rejects.toMatchObject({ status: 503 });
    }
    expect(rendered).toBe(3);
  });

  it("reports the plain failure when the browser cannot load the page either", async () => {
    const client = new FetchClient({
      minInterval: 0,
      retries: 0,
      renderer: async () => {
        throw new Error("CouldntResolveHost");
      },
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(null, { status: 503 }))),
    });
    const failure = client.getPage("https://science.ubc.ca/offline");
    await expect(failure).rejects.toMatchObject({ kind: "http", status: 503 });
    await expect(failure).rejects.toThrow(/browser escalation failed with Rendered fetch failed: CouldntResolveHost/);
  });

  it("retains only in-flight requests so page bodies do not accumulate", async () => {
    let pages = 0;
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => {
        if (!String(url).endsWith("/retained")) return new Response("");
        pages++;
        return new Response(`<html><body><main><p>${"Text. ".repeat(40)}</p></main></body></html>`);
      }),
    });
    await client.getPage("https://science.ubc.ca/retained");
    await client.getPage("https://science.ubc.ca/retained");
    expect(pages).toBe(2);
  });

  it("keeps a plain response that already carries page text", async () => {
    const rendered = vi.fn(async (url: string) => ({ url, status: 200, html: "unused" }));
    const client = new FetchClient({
      minInterval: 0,
      renderer: rendered,
      fetcher: fetcher((url) =>
        url.endsWith("robots.txt")
          ? new Response("")
          : new Response(`<html><body><main><p>${"Server text. ".repeat(40)}</p></main></body></html>`),
      ),
    });
    const page = await client.getPage("https://science.ubc.ca/plain");
    expect(rendered).not.toHaveBeenCalled();
    expect(page.body).toContain("Server text.");
  });

  it("retries an anti-bot 403 with browser request headers", async () => {
    const requested: Array<{ url: string; headers: Headers }> = [];
    const client = new FetchClient({
      minInterval: 0,
      retries: 1,
      fetcher: (async (input, init) => {
        const url = String(input);
        requested.push({ url, headers: new Headers(init?.headers) });
        if (url.endsWith("robots.txt")) return new Response("");
        const pageRequests = requested.filter((request) => !request.url.endsWith("robots.txt"));
        return pageRequests.length === 1
          ? new Response(null, { status: 403, headers: { "retry-after": "0" } })
          : new Response("article");
      }) as typeof fetch,
    });
    expect((await client.get("https://science.ubc.ca/guide")).body).toBe("article");
    const pages = requested.filter((request) => !request.url.endsWith("robots.txt"));
    expect(pages).toHaveLength(2);
    for (const page of pages) {
      expect(page.headers.get("user-agent")).toContain("Chrome/159.0.0.0");
      expect(page.headers.get("accept-language")).toBe("en-CA,en;q=0.9");
      expect(page.headers.get("sec-fetch-mode")).toBe("navigate");
    }
  });

  it("does not sleep for an hour when a 503 asks for a long wait", async () => {
    const waits: number[] = [];
    const client = new FetchClient({
      minInterval: 0,
      retries: 2,
      sleep: async (milliseconds: number) => {
        waits.push(milliseconds);
      },
      fetcher: fetcher((url) =>
        url.endsWith("robots.txt")
          ? new Response("")
          : new Response(null, { status: 503, headers: { "retry-after": "3600" } }),
      ),
    });
    await expect(client.get("https://history.ubc.ca/?p=14697")).rejects.toMatchObject({ status: 503 });
    expect(waits).toEqual([]);
  });

  it("honors the capped crawl delay on retries even when Retry-After is shorter", async () => {
    const time = clock();
    const starts: number[] = [];
    const client = new FetchClient({
      ...time,
      minInterval: 0,
      retries: 1,
      fetcher: fetcher((url) => {
        if (url.endsWith("robots.txt")) return new Response("User-agent: *\nCrawl-delay: 10\n");
        starts.push(time.now());
        return starts.length === 1
          ? new Response(null, { status: 503, headers: { "retry-after": "1" } })
          : new Response("article");
      }),
    });
    expect((await client.get("https://science.ubc.ca/guide")).body).toBe("article");
    expect(starts).toEqual([8000, 16000]);
  });

  it("caches a permanent browser failure and replays it without another request", async () => {
    const directory = await mkdtemp(path.join(EXTERNAL_BOUNDARY, "prose-failure-cache-"));
    temporary.push(directory);
    const page = "https://science.ubc.ca/blocked";
    let plain = 0;
    const first = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      retries: 0,
      now: () => 1000,
      renderer: async (url) => ({ url, status: 403, html: "" }),
      fetcher: fetcher((url) => {
        if (url.endsWith("robots.txt")) return new Response("");
        plain++;
        return new Response(null, { status: 403 });
      }),
    });
    await expect(first.getPage(page)).rejects.toMatchObject({ status: 403 });
    expect(plain).toBe(1);
    let network = 0;
    let renders = 0;
    const second = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      now: () => 5000,
      renderer: async (url) => {
        renders++;
        return { url, status: 200, html: "unexpected" };
      },
      fetcher: fetcher(() => {
        network++;
        throw new Error("No network expected");
      }),
    });
    await expect(second.getPage(page)).rejects.toMatchObject({ status: 403, terminal: true });
    expect(network).toBe(0);
    expect(renders).toBe(0);
  });

  it("caches a render timeout as unavailable and does not render it again", async () => {
    const directory = await mkdtemp(path.join(EXTERNAL_BOUNDARY, "prose-timeout-cache-"));
    temporary.push(directory);
    const page = "https://science.ubc.ca/slow";
    const first = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      retries: 0,
      timeout: 15,
      now: () => 1000,
      renderer: () => new Promise(() => {}),
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(""))),
    });
    const failure = await first.getRendered(page).catch((error: unknown) => error);
    expect(failure).toMatchObject({ kind: "network" });
    expect(fetchDisposition(failure as FetchError)).toBe("unavailable");
    let requests = 0;
    let renders = 0;
    const second = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      now: () => 5000,
      renderer: async (url) => {
        renders++;
        return { url, status: 200, html: "unexpected" };
      },
      fetcher: fetcher(() => {
        requests++;
        throw new Error("No network expected");
      }),
    });
    await expect(second.getPage(page)).rejects.toMatchObject({ kind: "network", terminal: true });
    expect(requests).toBe(0);
    expect(renders).toBe(0);
  });

  it("keeps the original retrieval timestamp when resuming from private cache", async () => {
    const directory = await mkdtemp(path.join(EXTERNAL_BOUNDARY, "prose-cache-"));
    temporary.push(directory);
    const first = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      now: () => 1000,
      fetcher: fetcher(() => new Response("article")),
    });
    const response = await first.get("https://science.ubc.ca/guide");
    let network = 0;
    const second = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      now: () => 5000,
      fetcher: fetcher(() => {
        network++;
        throw new Error("No network expected");
      }),
    });
    const resumed = await second.get("https://science.ubc.ca/guide");
    expect(resumed.retrieved_at).toBe(response.retrieved_at);
    expect(network).toBe(0);
    expect((await stat(directory)).mode & 0o777).toBe(0o700);
    const files = await readdir(directory);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect((await stat(path.join(directory, file))).mode & 0o777).toBe(0o600);
  });

  it("does not request a page the cache records as missing", async () => {
    const directory = await mkdtemp(path.join(EXTERNAL_BOUNDARY, "prose-cache-"));
    temporary.push(directory);
    const page = "https://lddi.educ.ubc.ca/calendar/2024-04-29/";
    let misses = 0;
    const first = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      retries: 0,
      now: () => 1000,
      fetcher: fetcher((url) => {
        if (url === page) misses++;
        return new Response("not found", { status: 404 });
      }),
    });
    await expect(first.get(page)).rejects.toMatchObject({ status: 404 });
    let network = 0;
    const second = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      retries: 0,
      now: () => 5000,
      fetcher: fetcher(() => {
        network++;
        throw new Error("No network expected");
      }),
    });
    await expect(second.get(page)).rejects.toMatchObject({ status: 404 });
    expect(misses).toBe(1);
    expect(network).toBe(0);
  });

  it("does not download a binary destination reached through a redirect", async () => {
    const requested: string[] = [];
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => {
        requested.push(url);
        return url.endsWith("robots.txt")
          ? new Response("")
          : new Response(null, { status: 302, headers: { location: "/uploads/diagram.jpeg" } });
      }),
    });
    await expect(client.get("https://science.ubc.ca/guide")).rejects.toMatchObject({ kind: "nonarticle" });
    expect(requested).not.toContain("https://science.ubc.ca/uploads/diagram.jpeg");
  });

  it("does not contact a host excluded from the run", async () => {
    const client = new FetchClient({
      blockedHosts: ["science.ubc.ca"],
      fetcher: fetcher(() => {
        throw new Error("No request allowed");
      }),
    });
    await expect(client.get("https://science.ubc.ca/guide")).rejects.toThrow("excluded from this run");
  });

  it("reports a bounded response failure instead of truncating prose", async () => {
    const client = new FetchClient({
      minInterval: 0,
      maxBytes: 5,
      fetcher: fetcher((url) => new Response(url.endsWith("robots.txt") ? "" : "too much prose")),
    });
    await expect(client.get("https://science.ubc.ca/guide")).rejects.toThrow("explicit 5-byte limit");
  });

  it("requests a page over plain HTTP before rendering it", async () => {
    const directory = await mkdtemp(path.join(EXTERNAL_BOUNDARY, "prose-render-"));
    temporary.push(directory);
    const requested: string[] = [];
    let rendered = 0;
    const client = new FetchClient({
      cacheDir: directory,
      minInterval: 0,
      retries: 0,
      fetcher: fetcher((url) => {
        requested.push(url);
        if (url.endsWith("robots.txt")) return new Response("");
        return new Response(null, { status: 403 });
      }),
      renderer: async (url) => {
        rendered++;
        return { url, status: 200, html: "<p>Rendered article</p>" };
      },
    });
    const response = await client.getPage("https://science.ubc.ca/guide");
    expect(response.body).toBe("<p>Rendered article</p>");
    expect(response.headers["x-ubc-renderer"]).toBe("stealthpanda");
    expect(requested.filter((url) => !url.endsWith("robots.txt"))).toEqual(["https://science.ubc.ca/guide"]);
    expect(rendered).toBe(1);
  });

  it("keeps ordinary requests on the HTTP path when a renderer is configured", async () => {
    let rendered = 0;
    const client = new FetchClient({
      minInterval: 0,
      retries: 0,
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(null, { status: 403 }))),
      renderer: async (url) => {
        rendered++;
        return { url, status: 200, html: "<p>Rendered article</p>" };
      },
    });
    await expect(client.get("https://science.ubc.ca/guide")).rejects.toMatchObject({ status: 403 });
    expect(rendered).toBe(0);
  });

  it("records a renderer failure as a processing failure rather than an unavailable page", async () => {
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(""))),
      renderer: async () => {
        throw new Error("Stealthpanda is not reachable");
      },
    });
    await expect(client.getRendered("https://science.ubc.ca/guide")).rejects.toMatchObject({
      kind: "invalid",
      message: expect.stringContaining("Stealthpanda is not reachable"),
    });
  });

  it("rejects a rendered redirect to a non-public host", async () => {
    const client = new FetchClient({
      minInterval: 0,
      fetcher: fetcher((url) => (url.endsWith("robots.txt") ? new Response("") : new Response(""))),
      renderer: async () => ({ url: "https://evil.example/page", status: 200, html: "<p>stolen</p>" }),
    });
    await expect(client.getRendered("https://science.ubc.ca/guide")).rejects.toThrow("Not a public UBC");
  });
});
