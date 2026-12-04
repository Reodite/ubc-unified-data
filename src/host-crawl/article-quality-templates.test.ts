import { describe, expect, it } from "vitest";
import { assertPublishableArticle } from "./article-quality.ts";

const source_url = "https://fixture.ubc.ca/template/";
const filler =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
const prose =
  "The program admits students each September. Applicants submit transcripts, a statement of purpose and two references.";

describe("Latin filler draft bodies", () => {
  it.each([
    ["a whole filler body", filler],
    ["filler beside real prose", `${prose}\n\n${filler}`],
    ["mixed filler paragraphs", `${filler}\n\n${prose}\n\nSed ut perspiciatis unde omnis iste natus error.`],
    ["an escaped filler body", filler.replaceAll(".", "\\.")],
  ])("rejects %s without rewriting it", (_, content_markdown) => {
    const document = Object.freeze({ source_url, content_markdown });
    expect(() => assertPublishableArticle(document)).toThrow(/Latin filler/);
    expect(document.content_markdown).toBe(content_markdown);
  });

  it("retains prose that quotes filler as an example", () => {
    expect(() =>
      assertPublishableArticle({
        source_url,
        content_markdown: `This guide explains how to replace sample text:\n\n> ${filler}\n\n${prose}`,
      }),
    ).not.toThrow();
  });

  it("does not treat ordinary prose or a short sample image caption as filler", () => {
    expect(() => assertPublishableArticle({ source_url, content_markdown: prose })).not.toThrow();
    expect(() =>
      assertPublishableArticle({
        source_url,
        content_markdown: `${prose}\n\n[Image](https://fixture.ubc.ca/placeholder.jpg)\n\nFigure A: this is a caption.`,
      }),
    ).not.toThrow();
  });
});
