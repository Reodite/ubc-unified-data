import { describe, expect, it } from "vitest";
import { publicProseScope } from "../../prose/scope.ts";
import { pageUrlPolicy } from "../urls.ts";
import { PAGE_REJECTIONS, rejectedPage } from "./page-rejections.ts";

const rejected = PAGE_REJECTIONS[0]!;

describe("page rejections", () => {
  it("returns the recorded reason for an exact rejected path", () => {
    expect(rejectedPage(`https://${rejected.hostname}/my-account/`)).toBe(rejected.reason);
    expect(rejectedPage(`https://${rejected.hostname}/my-account`)).toBe(rejected.reason);
  });

  it("leaves other hosts, nested paths and malformed URLs alone", () => {
    expect(rejectedPage("https://www.ubc.ca/my-account/")).toBeNull();
    expect(rejectedPage(`https://${rejected.hostname}/my-account/activity`)).toBeNull();
    expect(rejectedPage("not a url")).toBeNull();
  });

  it("routes prose scope through the list", () => {
    expect(publicProseScope(`https://${rejected.hostname}/my-account/`)).toBe(rejected.reason);
  });

  it("routes the document URL policy through the list", () => {
    expect(pageUrlPolicy(`https://${rejected.hostname}/my-account/`, rejected.hostname)).toEqual({
      code: "site-policy",
      reason: rejected.reason,
    });
  });
});
