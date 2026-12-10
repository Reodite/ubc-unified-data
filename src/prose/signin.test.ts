import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fetchDisposition, ProseClient, ProseFetchError } from "./client.ts";
import type { ProseSource } from "./model.ts";
import { readSignInBlacklist, writeSignInBlacklist } from "./signin-blacklist.ts";
import { signInFromReason, signInTarget } from "./signin.ts";

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

function source(key: string, host: string): ProseSource {
  return { key, title: `Public ${host} prose`, host, campus: "vancouver", strategy: "auto", scope: () => null };
}

function fetcher(handler: (url: string) => Response | Promise<Response>): typeof fetch {
  return (async (input) => handler(String(input))) as typeof fetch;
}

describe("CWL sign-in links", () => {
  it.each([
    [
      "https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO?execution=e1s1",
      "https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO",
    ],
    ["https://cwl.ubc.ca/login", "https://cwl.ubc.ca/login"],
    ["https://science.ubc.ca/Shibboleth.sso/Login?entityID=ubc", "https://science.ubc.ca/Shibboleth.sso/Login"],
    ["https://bridge.ubc.ca/SAML2/POST/SSO", "https://bridge.ubc.ca/SAML2/POST/SSO"],
  ])("recognizes the sign-in target %s", (url, expected) => {
    expect(signInTarget(url)).toBe(expected);
  });

  it.each([
    "https://science.ubc.ca/students/how-to-log-in",
    "https://ir.ubc.ca/idp-guide/",
    "https://www.cwl.ubc.ca.example.org/login",
    "not a url",
  ])("keeps the public page %s", (url) => {
    expect(signInTarget(url)).toBeNull();
  });

  it("reads a sign-in target from a recorded reason", () => {
    expect(
      signInFromReason(
        "ProseFetchError: Redirects to the CWL sign-in (https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO?execution=e1s1)",
      ),
    ).toBe("https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO");
    expect(
      signInFromReason("ProseFetchError: Not a public UBC content endpoint: https://authentication.ubc.ca/login"),
    ).toBe("https://authentication.ubc.ca/login");
    expect(signInFromReason("ProseFetchError: HTTP 404: https://science.ubc.ca/gone")).toBeNull();
  });

  it("skips the sign-in redirect and records it as excluded rather than a failure", async () => {
    const calls: string[] = [];
    const client = new ProseClient({
      minInterval: 0,
      fetcher: fetcher((url) => {
        calls.push(url);
        return url.endsWith("robots.txt")
          ? new Response("")
          : new Response(null, {
              status: 302,
              headers: {
                location: "https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO?execution=e1s1",
              },
            });
      }),
    });
    const failure = await client.get("https://science.ubc.ca/members-only").catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ProseFetchError);
    const fetchError = failure as ProseFetchError;
    expect(fetchError.kind).toBe("signin");
    expect(fetchError.message).toContain("CWL sign-in (https://authentication.ubc.ca/");
    expect(fetchError.url).toBe("https://science.ubc.ca/members-only");
    expect(fetchDisposition(fetchError)).toBe("excluded");
    expect(calls).toEqual(["https://science.ubc.ca/robots.txt", "https://science.ubc.ca/members-only"]);
  });

  it("writes one blacklist row per host with the affected pages", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "prose-signin-"));
    directories.push(root);
    const blocked = "https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO?execution=e1s1";
    const folder = path.join(root, "prose", "private.ubc.ca");
    await mkdir(folder, { recursive: true });
    await writeFile(
      path.join(folder, "_inventory.json"),
      JSON.stringify([
        { url: "https://private.ubc.ca/b/", status: "unavailable", reason: `ProseFetchError: HTTP 302 -> ${blocked}` },
        { url: "https://private.ubc.ca/a/", status: "unavailable", reason: `ProseFetchError: HTTP 302 -> ${blocked}` },
        { url: "https://private.ubc.ca/gone/", status: "unavailable", reason: "ProseFetchError: HTTP 404" },
      ]),
    );
    const records = await writeSignInBlacklist([source("private.ubc.ca", "private.ubc.ca")], root);
    expect(records).toEqual([
      {
        host: "private.ubc.ca",
        sign_in_url: "https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO",
        count: 2,
        urls: ["https://private.ubc.ca/a/", "https://private.ubc.ca/b/"],
      },
    ]);
    const written = JSON.parse(await readFile(path.join(root, "prose", "_signin-blacklist.json"), "utf8"));
    expect(written.total).toBe(2);
    expect(written.hosts).toEqual(records);
    expect(await readSignInBlacklist(root)).toEqual(["https://private.ubc.ca/a/", "https://private.ubc.ca/b/"]);
    expect(await readSignInBlacklist(path.join(root, "absent"))).toEqual([]);
  });

  it("skips a blacklisted page without a request", async () => {
    const calls: string[] = [];
    const client = new ProseClient({
      minInterval: 0,
      signInPages: ["https://science.ubc.ca/members-only"],
      fetcher: fetcher((url) => {
        calls.push(url);
        return new Response("article");
      }),
    });
    const failure = await client.get("https://science.ubc.ca/members-only").catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ProseFetchError);
    expect((failure as ProseFetchError).kind).toBe("signin");
    expect((failure as ProseFetchError).message).toContain("blacklist");
    expect(calls).toEqual([]);
  });
});
