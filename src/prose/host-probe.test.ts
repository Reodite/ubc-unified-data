import { describe, expect, it } from "vitest";
import { ProseFetchError, type ProseResponse } from "./client.ts";
import { assessHost, conclude, concludeRender, probeHttp, probePlan } from "./host-probe.ts";

const at = "2026-12-08T00:00:00.000Z";
const paragraph = "Program requirements and advising for students in the faculty. ".repeat(5);
const page = (title: string, body = `<main><p>${paragraph}</p></main>`) =>
  `<html><head><title>${title}</title></head><body>${body}</body></html>`;
const response = (url: string, body: string): ProseResponse => ({
  url,
  requested_url: url,
  status: 200,
  headers: { "content-type": "text/html; charset=utf-8" },
  body,
  retrieved_at: at,
});
const client = (handler: (url: string) => Promise<ProseResponse>) => ({ get: handler });
const failure = (url: string, status: number | null, message: string, kind: "http" | "access" | "network") =>
  new ProseFetchError(message, url, status, kind);

describe("host probe", () => {
  it("keeps a host on HTTP when plain requests return content", async () => {
    const probe = await probeHttp(
      "science.ubc.ca",
      "https://science.ubc.ca/",
      client(async (url) => response(url, page("Programs"))),
    );
    expect(probe.outcome).toBe("http");
    expect(
      conclude(
        {
          host: "science.ubc.ca",
          evidence: probe.url,
          http_status: 200,
          reason: probe.reason,
          decision: "http",
          httpWorks: true,
          renderUrl: null,
        },
        at,
      ),
    ).toMatchObject({ tier: "http", record: { rendered_status: null } });
  });

  it("keeps a host on HTTP when its pages carry text alongside CMS shortcode markers", async () => {
    const marked = await probeHttp(
      "vancouver.housing.ubc.ca",
      "https://vancouver.housing.ubc.ca/",
      client(async (url) => response(url, page("Housing", `<main><p>[vc_row]</p><p>${paragraph}</p></main>`))),
    );
    expect(marked.outcome).toBe("http");
  });

  it("renders hosts that answer with a bot interstitial or a JavaScript shell", async () => {
    const interstitial = await probeHttp(
      "www.psych.ubc.ca",
      "https://www.psych.ubc.ca/",
      client(async (url) => response(url, page("Just a moment..."))),
    );
    expect(interstitial.outcome).toBe("render");
    const shell = await probeHttp(
      "www.psych.ubc.ca",
      "https://www.psych.ubc.ca/",
      client(async (url) => response(url, page("Psychology", ""))),
    );
    expect(shell.outcome).toBe("render");
  });

  it("classifies blocking failures, missing pages and unfixable network errors", async () => {
    const blocked = await probeHttp(
      "www.psych.ubc.ca",
      "https://www.psych.ubc.ca/",
      client(async (url) => {
        throw failure(url, 403, `HTTP 403: ${url}`, "http");
      }),
    );
    expect(blocked).toMatchObject({ outcome: "render", status: 403 });

    const missing = await probeHttp(
      "aerl.ubc.ca",
      "https://aerl.ubc.ca/",
      client(async (url) => {
        throw failure(url, 404, `HTTP 404: ${url}`, "http");
      }),
    );
    expect(missing).toMatchObject({ outcome: "dead", reason: "HTTP 404" });

    const login = await probeHttp(
      "www.eoas.ubc.ca",
      "https://www.eoas.ubc.ca/",
      client(async (url) => {
        throw failure(url, 401, `HTTP 401: ${url}`, "http");
      }),
    );
    expect(login.outcome).toBe("dead");

    const robots = await probeHttp(
      "aerl.ubc.ca",
      "https://aerl.ubc.ca/",
      client(async (url) => {
        throw failure(url, null, `Disallowed by robots.txt: ${url}`, "access");
      }),
    );
    expect(robots.reason).toMatch(/robots\.txt/);

    const deadDns = await probeHttp(
      "aquatics.ubc.ca",
      "https://aquatics.ubc.ca/",
      client(async () => {
        throw failure(
          "https://aquatics.ubc.ca/",
          null,
          "fetch failed: Error: getaddrinfo ENOTFOUND aquatics.ubc.ca",
          "network",
        );
      }),
    );
    expect(deadDns).toMatchObject({ outcome: "dead", reason: expect.stringContaining("ENOTFOUND") });

    const timeout = await probeHttp(
      "give.ubc.ca",
      "https://give.ubc.ca/",
      client(async (url) => {
        throw failure(url, null, "The operation was aborted due to timeout", "network");
      }),
    );
    expect(timeout.outcome).toBe("render");
  });

  it("samples past a dead page before calling a host dead", async () => {
    const assessment = await assessHost(
      {
        host: "science.ubc.ca",
        samples: ["https://science.ubc.ca/stale", "https://science.ubc.ca/"],
        blocked: null,
      },
      client(async (url) =>
        url.endsWith("/stale")
          ? Promise.reject(failure(url, 404, `HTTP 404: ${url}`, "http"))
          : response(url, page("Science")),
      ),
    );
    expect(assessment).toMatchObject({ decision: "http", httpWorks: true });

    const both = await assessHost(
      {
        host: "science.ubc.ca",
        samples: ["https://science.ubc.ca/stale", "https://science.ubc.ca/"],
        blocked: null,
      },
      client(async (url) => Promise.reject(failure(url, 404, `HTTP 404: ${url}`, "http"))),
    );
    expect(both.decision).toBe("dead");
    expect(both.reason).toBe("HTTP 404");
  });

  it("renders the homepage when no sampled page answers plain HTTP", async () => {
    const assessment = await assessHost(
      {
        host: "science.ubc.ca",
        samples: ["https://science.ubc.ca/programs", "https://science.ubc.ca/"],
        blocked: null,
      },
      client(async (url) => {
        throw failure(url, 403, `HTTP 403: ${url}`, "http");
      }),
    );
    expect(assessment).toMatchObject({
      decision: "render",
      httpWorks: false,
      renderUrl: "https://science.ubc.ca/",
    });
  });

  it("keeps a working host on HTTP when its blocked page cannot be rendered either", async () => {
    const assessment = await assessHost(
      {
        host: "science.ubc.ca",
        samples: ["https://science.ubc.ca/programs"],
        blocked: "https://science.ubc.ca/blocked",
      },
      client(async (url) => {
        if (url.endsWith("/blocked")) throw failure(url, 403, `HTTP 403: ${url}`, "http");
        return response(url, page("Programs"));
      }),
    );
    expect(assessment).toMatchObject({ decision: "render", httpWorks: true, http_status: 403 });
    const result = await concludeRender(
      assessment,
      async () => ({ url: "https://science.ubc.ca/blocked", status: 403, html: "" }),
      at,
    );
    expect(result).toMatchObject({ tier: "http", record: { rendered_status: 403 } });
  });

  it("promotes a blocked host to browser when the rendered page works", async () => {
    const assessment = await assessHost(
      {
        host: "www.psych.ubc.ca",
        samples: ["https://www.psych.ubc.ca/programs"],
        blocked: "https://www.psych.ubc.ca/blocked",
      },
      client(async (url) => {
        if (url.endsWith("/blocked")) throw failure(url, 403, `HTTP 403: ${url}`, "http");
        return response(url, page("Psychology"));
      }),
    );
    const browser = await concludeRender(
      assessment,
      async () => ({ url: "https://www.psych.ubc.ca/blocked", status: 200, html: page("Psychology") }),
      at,
    );
    expect(browser).toMatchObject({ tier: "browser", record: { http_status: 403, rendered_status: 200 } });
  });

  it("marks a host dead when nothing renders", async () => {
    const dead = await conclude(
      {
        host: "science.ubc.ca",
        evidence: "https://science.ubc.ca/programs",
        http_status: 403,
        reason: "HTTP 403",
        decision: "render",
        httpWorks: false,
        renderUrl: "https://science.ubc.ca/programs",
      },
      at,
    );
    expect(dead.tier).toBe("dead");
    const rendered = await concludeRender(
      {
        host: "science.ubc.ca",
        evidence: "https://science.ubc.ca/programs",
        http_status: 403,
        reason: "HTTP 403",
        decision: "render",
        httpWorks: false,
        renderUrl: "https://science.ubc.ca/programs",
      },
      async () => {
        throw new Error("CDP connection closed");
      },
      at,
    );
    expect(rendered).toMatchObject({ tier: "dead", record: { rendered_status: null } });
    expect(rendered.record.reason).toMatch(/CDP connection closed/);
  });

  it("plans content samples and a previously blocked page", () => {
    const inventory = [
      { url: "https://science.ubc.ca/", status: "collected" },
      { url: "https://science.ubc.ca/programs", status: "collected" },
      { url: "https://science.ubc.ca/missing", status: "unavailable", reason: "ProseFetchError: HTTP 404:" },
      { url: "https://science.ubc.ca/blocked", status: "unavailable", reason: "ProseFetchError: HTTP 403:" },
    ];
    expect(probePlan("science.ubc.ca", inventory)).toEqual({
      host: "science.ubc.ca",
      samples: ["https://science.ubc.ca/programs", "https://science.ubc.ca/"],
      blocked: "https://science.ubc.ca/blocked",
    });
    expect(probePlan("science.ubc.ca", [])).toEqual({
      host: "science.ubc.ca",
      samples: ["https://science.ubc.ca/"],
      blocked: null,
    });
    const many = Array.from({ length: 6 }, (_, index) => ({
      url: `https://science.ubc.ca/p${index}`,
      status: "collected",
    }));
    expect(probePlan("science.ubc.ca", many).samples).toEqual([
      "https://science.ubc.ca/p0",
      "https://science.ubc.ca/p1",
      "https://science.ubc.ca/p2",
      "https://science.ubc.ca/p3",
      "https://science.ubc.ca/",
    ]);
  });
});
