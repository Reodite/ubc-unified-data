export const PROSE_AUDIENCES = ["undergraduate_and_shared", "public_institutional"] as const;

export type ProseAudience = (typeof PROSE_AUDIENCES)[number];

const ASSET =
  /\.(?:pdf|docx?|xlsx?|pptx?|zip|gz|png|jpe?g|gif|webp|svg|ico|mp[34]|mov|avi|ics|xml|json|csv|txt|woff2?|ttf)$/i;
const PRIVATE_ROUTE =
  /^\/(?:wp-json|wp-admin|wp-login\.php|admin|user|login|login_required|signin|logout|saml|idp|auth|search|feed|tag|category|author)(?:\/|$)/i;
const RECORD_ROUTE = /\/(?:profile|profiles|people|alumni-profile|alumni-profiles|event|events)(?:\/|$)/i;
const INTERSTITIAL_TITLE = /^(?:search|site search|log ?in|sign ?in|page not found|404)\b/i;

/**
 * Accept public article prose on any UBC host and reject access controls, administration,
 * taxonomy routes, non-HTML attachments and individual profile/event records.
 */
export function publicProseScope(value: string, title = ""): string | null {
  const url = new URL(value);
  let route = url.pathname.toLowerCase();
  try {
    route = decodeURIComponent(route);
  } catch {}
  if (ASSET.test(route) || /^\/file\/[^/]+\/download(?:\/|$)/.test(route))
    return "Linked attachment rather than an HTML prose article; retained as a source link.";
  if (PRIVATE_ROUTE.test(route))
    return "Authentication, administration, search or taxonomy route rather than an article.";
  if (RECORD_ROUTE.test(route)) return "Individual profile or event record rather than a prose article.";
  if (INTERSTITIAL_TITLE.test(title.trim())) return "Search, login or navigation interstitial rather than an article.";
  return null;
}
