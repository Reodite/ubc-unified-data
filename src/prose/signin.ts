/** Hosts that serve the UBC CWL single sign-on instead of public pages. */
const SIGN_IN_HOST = /^(?:authentication|cwl|idp|shib|shibboleth|sso)\./i;
/** Paths that start an interactive login on a UBC host. */
const SIGN_IN_PATH = /^\/(?:idp|saml|Shibboleth\.sso)(?:\/|$)|\/SAML2\/(?:Redirect|POST)\/SSO/i;
const URL_IN_REASON = /https:\/\/[^\s)]+/;

/** Return the sign-in URL when a link leads to the CWL single sign-on, or null for a public page. */
export function signInTarget(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  // The recorded target drops the query: a SAML request carries a fresh, long token on every redirect.
  if (SIGN_IN_HOST.test(url.hostname) || SIGN_IN_PATH.test(decodeURIComponent(url.pathname)))
    return `${url.origin}${url.pathname}`;
  return null;
}

/** Read the sign-in target out of a recorded failure reason, when the reason names one. */
export function signInFromReason(reason: string): string | null {
  const found = URL_IN_REASON.exec(reason)?.[0];
  return found ? signInTarget(found) : null;
}
