# Host documents

Every scraped Markdown document lives under the host folder for its source:

```text
data/documents-index.json   compact host list, counts, status, sizes and paths
data/documents/<host>/
  articles.json       one row per stored document, or a chunk pointer
  _inventory.json     every discovered URL and its outcome, or a chunk pointer
  _coverage.json      host counts, status and crawl notes
  markdown/
    <sha256>.md       plain Markdown body, no header
```

Every folder directly under `data/documents/` is a hostname. `articles.json` and
`_inventory.json` split into numbered chunks when they would exceed 10 MB; the
canonical path then holds a small pointer. A host with no stored articles can
lack a `markdown/` folder; Git does not track empty directories.

## Identity and rows

A document id is derived from the host and canonical page URL:

```text
id = "documents:<host>:<sha256(host + "\n" + source_url).slice(0, 24)>"
markdown_id = "<sha256(id)>.md"
```

Each row keeps `id`, `host`, `source_url`, `title`, `content_sha256`,
`markdown_id`, `campus`, `source_modified_at`, `retrieved_at`, `source_records`,
`links`, `warnings` and `alternate_urls`. The Markdown body is stored only in
`markdown/`. `content_sha256` covers `title + "\n" + body`.

One source URL is stored once across the corpus. When two sources have the same
canonical URL, one row and body stay. Alternate URLs are canonical public UBC
addresses and do not collide with any stored source or alternate URL.

## Source rules

Host rules are data:

- [`src/scrape/hosts.ts`](../src/scrape/hosts.ts): curated source overrides and
  retired host notes.
- [`src/scrape/mirrors.ts`](../src/scrape/mirrors.ts): mirrored article sources.
- [`src/scrape/host-list.json`](../src/scrape/host-list.json): registered
  hostnames, rejected hosts and inactive hosts.
- [`src/scrape/host-notes.ts`](../src/scrape/host-notes.ts): off-topic hosts and
  zero-article evidence.
- [`src/scrape/scope.ts`](../src/scrape/scope.ts): shared public page scope.

Normal scraping skips rejected, inactive and retired hosts. Uncurated registered
hosts use the `auto` strategy with the shared public page scope. A host can
override the strategy (`wordpress`, `drupal`, `sitemap`, `links`, `mirror`,
`auto`), roots, sitemaps, selectors or scope when it needs special handling.

## Scraping

```sh
npm run scrape -- --list
npm run scrape
npm run scrape -- workday.students.ubc.ca
```

With no host arguments, `npm run scrape` selects hosts without a settled
`combined-links-v1` coverage record. Named hosts run even if they already carry
that record. Each page is requested over plain HTTP first; failed or textless
pages can fall back to a browser renderer when Stealthpanda is reachable.
Start it with `npm run stealthpanda:up` and stop it with `npm run stealthpanda:down`.

Keep response caches outside the repository at
`$UBC_TMP_ROOT/ubc-unified-data/state/scrape/cache/` (default parent
`$HOME/Projects/ubc-tmp`). Cached retrieval timestamps are preserved.

Each host writes its own folder. Markdown bodies are written first, then
`articles.json`, `_inventory.json` and `_coverage.json`. A settled host prunes
files that are no longer listed. After a scrape run, `data/documents-index.json`
is rebuilt from the host folders.

## Checks

```sh
npm run check:documents
npm run check:documents -- --summary
npm run check:documents -- workday.students.ubc.ca
npm run check:documents -- --changed
```

The checker verifies folder layout, hostnames, row fields, URL-based ids, safe
Markdown bodies, hashes, links, source references, alternate URLs, global URL
uniqueness, inventory field types and accounting, coverage metadata and counts,
and the root documents index. `--changed` checks hosts with uncommitted changes
under `data/documents/`. It does not confirm source accuracy, freshness or
eligibility.
