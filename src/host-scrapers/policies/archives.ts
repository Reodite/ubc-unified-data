import { readFileSync } from "node:fs";

/** Reviewed archive classes that contain no documents for each exact host. */
export const REVIEWED_EMPTY_ARCHIVE_CLASSES: Readonly<Record<string, readonly string[]>> = Object.freeze(
  JSON.parse(readFileSync(new URL("./reviewed-archives.json", import.meta.url), "utf8")),
);
