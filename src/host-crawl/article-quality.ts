import type { SearchDocument } from "./contracts.ts";

function comparisonBody(body: string): string {
  // Compare escaped punctuation and emphasis without changing retained text or its hashes.
  return body
    .replace(/\\([.*_])/g, "$1")
    .replace(/[*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const EMPTY_ARCHIVE_BODIES = new Set([
  "Apologies, but no results were found",
  "Apologies, but no results were found.",
  "Apologies, but no events were found for the requested venue.",
  "Apologies, but no events were found for the requested category.",
  "Apologies, but no events were found for the requested tag.",
  "Apologies, but no results were found for the requested archive.",
]);

/** Identify exact empty messages; archive exclusion also requires source-bound role and conflict checks. */
export function isKnownEmptyArchiveBody(body: string): boolean {
  return EMPTY_ARCHIVE_BODIES.has(comparisonBody(body));
}

const PLACEHOLDER_BODIES = new Map<string, string>([
  ...[...EMPTY_ARCHIVE_BODIES].map((body): [string, string] => [body, "empty results"]),
  ["You must be logged in as an instructor to view this content.", "instructor login notice"],
  ["Lorem ipsum… Lorem ipsum… Lorem ipsum…", "repeated Lorem placeholder"],
  [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    "Lorem placeholder",
  ],
  [
    Array(3)
      .fill(
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
      )
      .join(" "),
    "repeated Lorem paragraph",
  ],
  [
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry’s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    "typesetting placeholder",
  ],
  ["On this page", "navigation only"],
  [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce eget lobortis nibh. Phasellus risus mi, interdum eu tristique et, vestibulum vel tellus. Aliquam lectus nisi, lacinia vitae egestas vel, feugiat non tortor. Aenean nec eros eu urna mollis rutrum. Fusce nec lacus vel arcu tempus elementum. Nunc rutrum nibh vel leo tempus at interdum ipsum dignissim. Pellentesque tincidunt, est in bibendum euismod, ante orci interdum lacus, at dictum ante eros vitae massa.",
    "Lorem placeholder",
  ],
  [
    "Under Construction – this page is currently under construction and will be updated soon. You must be logged in as an instructor to view this content.",
    "construction and instructor login notice",
  ],
]);

const NOTICE_PLACEHOLDERS = new Set(
  [
    "News page here",
    "Events page goes here.",
    "Sorry, no posts matched your criteria.",
    "You are not allowed to view this content.",
    "This is for students.",
    "This page is for staff.",
    "This page is for faculty.",
    "This is the content of your about page",
    "Oops\\! We could not locate your form.",
    "Some paragraph",
    "To be posted",
    "test",
    "\\[portfolio\\_slideshow id\\=380\\]",
    "- xxxx - xxxx - xxxx",
    "- xxxxxxx - xxxxxxx - xxxxxxx",
    "Stay tuned for updates.",
    "This is a sample post.",
    "Coming soon...",
    "This page is under construction.",
    "A sample news post.",
    "Page under construction",
    "\\[table “3” not found /\\]",
    "blah",
    "Content coming soon",
    "Contents to be added.",
    "\\[profilelist\\]",
    "Coming Soon\\!",
    "Coming soon\\!",
    "## Coming soon\\!",
    "Coming Soon!",
    "Coming soon!",
  ].map(comparisonBody),
);

const LATIN_FILLER =
  /(?:lorem ipsum|dolor sit amet|consectetur adipiscing|sed do eiusmod|ut labore et dolore|sed ut perspiciatis|accusantium doloremque)/i;

/** Reject draft pages whose prose is Latin filler; blockquoted examples remain publishable. */
function hasFillerParagraph(markdown: string): boolean {
  return markdown
    .split(/\n\s*\n/)
    .filter((paragraph) => !/^\s*>/.test(paragraph))
    .some((paragraph) => LATIN_FILLER.test(paragraph));
}

/** Reject observed placeholder-only bodies, not articles that quote or discuss them. */
export function assertPublishableArticle(
  document: Readonly<Pick<SearchDocument, "content_markdown" | "source_url">>,
): void {
  const body = comparisonBody(document.content_markdown);
  const placeholder =
    PLACEHOLDER_BODIES.get(body) ??
    (NOTICE_PLACEHOLDERS.has(body) ? "unfinished source or access-denial notice" : undefined) ??
    (hasFillerParagraph(document.content_markdown) ? "Latin filler draft text" : undefined);
  if (placeholder)
    throw new Error(`Article body contains only a known placeholder (${placeholder}): ${document.source_url}`);
}
