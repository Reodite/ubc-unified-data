import { load } from "cheerio";

/** The least page text a response needs before it counts as server-rendered prose. */
export const MINIMUM_PAGE_TEXT = 200;

/** True when a response carries enough readable text to be worth extracting without a browser. */
export function hasPageText(html: string): boolean {
  const text = load(html)("body").text().replace(/\s+/g, " ").trim();
  return text.length >= MINIMUM_PAGE_TEXT;
}
