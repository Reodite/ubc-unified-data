/** Named entities a page title commonly carries; numeric forms are decoded separately. */
const ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  hellip: "...",
  ldquo: '"',
  lsquo: "'",
  lt: "<",
  mdash: "-",
  nbsp: " ",
  ndash: "-",
  quot: '"',
  rdquo: '"',
  rsquo: "'",
};

/** Title text that names a page position rather than the site. */
const GENERIC = new Set([
  "",
  "accueil",
  "blog",
  "front page",
  "home",
  "home page",
  "homepage",
  "index",
  "main page",
  "news",
  "posts",
  "untitled",
  "welcome",
]);
const JUNK = /^(?:home(?:$|[\s_-].*)|front ?page|index|untitled|welcome.*|main page)$/i;
const BRANDING =
  /^(?:ubc|the university of british columbia|university of british columbia|ubc vancouver|ubc okanagan|home|home ?page|homepage)$/i;

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (entity, name: string) => ENTITIES[name.toLowerCase()] ?? entity);
}

/** The page's own `<title>` text, decoded and whitespace-collapsed, or null when absent. */
export function htmlTitle(html: string): string | null {
  const raw = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (!raw) return null;
  const text = decodeEntities(raw).replace(/\s+/g, " ").trim();
  return text || null;
}

/**
 * The site's display name, read from its homepage title. A title puts the site name and a tagline
 * beside each other with a separator, so the first segment that is not site chrome is the name.
 * Returns null when the title only names a page position, repeats the hostname or is absent.
 */
export function siteNameFromHtml(host: string, html: string): string | null {
  const title = htmlTitle(html);
  if (!title) return null;
  const bare = host.replace(/^www\./, "").toLowerCase();
  for (const raw of title.split(/\s+[|•]\s+|\s+[-–—]\s+/)) {
    const part = raw.trim();
    if (!part) continue;
    const key = part.toLowerCase();
    if (GENERIC.has(key) || JUNK.test(part) || BRANDING.test(part)) continue;
    if (key === host.toLowerCase() || key === bare || key.endsWith(".ubc.ca")) continue;
    const trimmed = part.replace(/[\s|:–—-]+$/, "").trim();
    const head = trimmed.includes(": ") ? trimmed.slice(0, trimmed.indexOf(": ")).trim() : trimmed;
    const name = head.length >= 3 && head.length <= 80 ? head : trimmed.slice(0, 120);
    if (name) return name;
  }
  return null;
}
