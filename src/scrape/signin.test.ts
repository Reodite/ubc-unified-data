import { describe, expect, it } from "vitest";
import { FetchClient, fetchDisposition, FetchError } from "./fetch.ts";
import { signInFromReason, signInTarget } from "./signin.ts";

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
        "FetchError: Redirects to the CWL sign-in (https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO?execution=e1s1)",
      ),
    ).toBe("https://authentication.ubc.ca/idp/profile/SAML2/Redirect/SSO");
    expect(signInFromReason("FetchError: Not a public UBC content endpoint: https://authentication.ubc.ca/login")).toBe(
      "https://authentication.ubc.ca/login",
    );
    expect(signInFromReason("FetchError: HTTP 404: https://science.ubc.ca/gone")).toBeNull();
  });

  it("skips the sign-in redirect and records it as excluded rather than a failure", async () => {
    const calls: string[] = [];
    const client = new FetchClient({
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
    expect(failure).toBeInstanceOf(FetchError);
    const fetchError = failure as FetchError;
    expect(fetchError.kind).toBe("signin");
    expect(fetchError.message).toContain("CWL sign-in (https://authentication.ubc.ca/");
    expect(fetchError.url).toBe("https://science.ubc.ca/members-only");
    expect(fetchDisposition(fetchError)).toBe("excluded");
    expect(calls).toEqual(["https://science.ubc.ca/robots.txt", "https://science.ubc.ca/members-only"]);
  });
});
