import { errorMessage, Http } from "../core/http.ts";
import {
  CDX_CURSOR_FILE,
  cdxWindowUrl,
  parseCdxWindow,
  walkCdx,
  type CdxWindow,
} from "../host-crawl/discovery/cdx-walk.ts";

/** Window sizes the CDX server answers without cutting the response or returning 503. */
const LIMITS = [200000, 120000, 60000, 20000];
const WINDOWS = 10;
const TIMEOUT_SECONDS = 420;

/** Fetch one window, taking the first limit the server completes. */
async function fetcher(http: Http): Promise<(resumeKey: string, limit: number) => Promise<CdxWindow>> {
  return async (resumeKey, limit) => {
    let lastError: unknown = null;
    for (const size of [limit, ...LIMITS.filter((value) => value !== limit)]) {
      try {
        return parseCdxWindow(await http.getText(cdxWindowUrl(resumeKey, size)));
      } catch (error) {
        lastError = error;
      }
    }
    throw new Error(`CDX window failed at every limit: ${errorMessage(lastError)}`);
  };
}

/** Resume the UBC Wayback CDX walk from data/cdx-cursor.json and report the next position. */
export async function main(): Promise<number> {
  const http = new Http({ timeout: TIMEOUT_SECONDS, retries: 2 });
  const result = await walkCdx({
    file: CDX_CURSOR_FILE,
    fetchWindow: await fetcher(http),
    maxWindows: WINDOWS,
    onWindow: (window) =>
      console.log(
        `window ${window.windows}: ${window.rows} rows, ${window.rowsWalked} walked, next=${window.next}, last=${window.last}`,
      ),
  });
  if (result.windows === 0) {
    console.log(
      `Index end already recorded at row ${result.indexEnd?.final_rows_walked}; the final window held ${result.indexEnd?.final_window_rows} rows; stored cursor row ${result.rowsWalked}.`,
    );
    return 0;
  }
  if (result.status === "exhausted") {
    console.log(
      `Index end at row ${result.indexEnd?.final_rows_walked}; the final window held ${result.indexEnd?.final_window_rows} rows; ${result.hosts.length} hostnames named.`,
    );
    return 0;
  }
  console.log(
    `Stopped after ${result.windows} windows at row ${result.rowsWalked}; the stored resume key continues from there.`,
  );
  return 0;
}

if (import.meta.main) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
