# Collecting and maintaining data

Use Node 24+ and `npm ci`. See [consumer contracts](querying.md) and the
[host workflow](hosts.md). Find sources in the [collector registry](../src/collectors/index.ts),
[host sources](../src/scrape/hosts.ts) and [mirrors](../src/scrape/mirrors.ts);
find published tables in the [structured catalog](../data/manifest.json) and host
documents under [`data/documents/`](../data/documents/).

## Structured refresh

```sh
npm run update -- --list
npm run update
npm run update -- courses events
npm run update -- --skip people
npm run update -- housing libraries support policies --workers 3 --min-interval 300
npm run update -- bookings
npm run validate:facts
```

Defaults: `--workers 8`, `--timeout 60` seconds, `--min-interval 0` milliseconds.
Repeat `--skip` to omit groups. Failed groups retain prior manifest datasets;
other groups continue, then the command exits nonzero. Successful groups prune
unwritten files. Housing, libraries, support and policies fetch before writing.
Each run rebuilds `data/catalog.json` and `data/manifest.json`. Either index is
split into numbered chunks with a pointer file once it would exceed 10 MB.
The manual [sync workflow](../.github/workflows/sync.yml) runs structured refreshes;
it has no schedule and excludes document scraping.

### Campus selection

Use `--campus vancouver` (default), `--campus okanagan` or `--campus both`.
Successful pruning removes unselected campus files; the manifest records selection.
Keep unlabelled records rather than guessing their campus.

- Geospatial: select `ubcv/` or `ubco/`; retain `off-campus/`.
- Calendar/finances: select calendar hosts and campus-specific cost inputs.
- Courses: use `_V`/`_O`, term/subject labels or timetable relationships.
- Admissions: resolve campus taxonomy IDs and requirements; retain shared programs.
- Learning spaces: Vancouver-only upstream ignores its campus parameter.
- Events have no campus field. People, services and reports use source-site scope.

Apply undergraduate audience rules below. Review host campus scope and exceptions
under [source rules](hosts.md#source-rules).

## Source quirks

- Pin GitHub mirrors to commit SHAs in `_source.json`. Preserve geospatial layouts
  and rows; record coordinate-header corrections. Standalone theme repositories
  can omit data. Preserve raw grade CSVs and source dates from the third-party mirror.
- Course nodes represent offering years; sections hold instructors/times.
  Drupal caps pages at 50. Structured `jsonapiCollection` fans out known offsets
  or follows `links.next`; its cursor fallback stops at an empty batch.
  `drupalRecords` rejects empty intermediate pages and checks totals/identities.
- Calendar: retain descriptions beside parsed requirements; dedicated fields can
  be empty. Match alias prefixes to page titles for ancestry. Term tables use
  columns; drop/withdrawal tables use rows. Use year-bearing labels to preserve
  `applies_to`/`event` orientation and multi-day windows. Retain UBC-specific holidays.
- Learning spaces: discover each tab's `data-config` and fresh nonce. Retain room
  labels; derive floors from recognized schemes. Event venue addresses are not coordinates.
- Admissions: fetch requirements per shared group/curriculum; IB uses rendered HTML.
  Tuition tables can lack `<th>`: retain value headers, cohort/divider labels and
  non-money notes. Treat estimator matches as derivations.
- People APIs provide partial public-profile coverage (`_sites.json`). Index
  report PDF/CSV/XLSX links with source pages; do not invent report contents.

### Undergraduate source selection

Publish structured facts and links, including qualifying shared graduate/staff
resources; inclusion does not establish eligibility.

- **Housing:** use residence/room sitemaps, the directory and fee pages under parent
  `48`. General WordPress pages include empty placeholders; use reviewed guidance
  IDs in `_source.json`. Require quick facts that mention undergraduates; retain shared
  residences. Acadia Park's omission does not establish family-housing ineligibility.
  Join fees/rooms through official links, normalizing slashes/fragments, not titles
  or front-desk addresses.
- **Libraries:** request `calendar.inc.php` with `location_id`, `year`, `month` as
  a read-only form request. Collect the current America/Vancouver month plus three.
  Conflicting/unknown rules mean `unknown`, not `closed`. Keep `hours_id` and
  `booking_lid` separate; use the reviewed crosswalk and retain the
  [Research Commons discrepancy](querying.md#buildings-housing-and-libraries).
- **Support:** require Students in IT's audience taxonomy; Wellbeing needs student
  audience, undergraduate/unspecified population and campus filtering. Preserve
  literal `missing` sentinels in `_unavailable.json`; fail on unknown ordinary IDs.
  Keep Learning Commons' link index separate from prose.
- **Policies:** select `_source.json` codes from Counsel's index/API. Consult binding
  documents for legal status; listing metadata cannot establish it.

### Housing TLS chain

For `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, supply a verified issuing intermediate with
`NODE_EXTRA_CA_CERTS`. Check the current server certificate's issuer before using
this example; retain root and hostname verification.

```sh
work=$(mktemp -d)
curl --fail --location --max-time 30 \
  http://crt.sectigo.com/EntrustOVTLSIssuingECCCA2.crt \
  --output "$work/issuer.der" &&
openssl x509 -inform DER -in "$work/issuer.der" -out "$work/issuer.pem" &&
openssl verify -CApath /etc/ssl/certs "$work/issuer.pem" &&
NODE_EXTRA_CA_CERTS="$work/issuer.pem" \
  npm run update -- housing --workers 3 --min-interval 300
```

Do not disable certificate checks.

## Document scraping

All scraped Markdown lives under `data/documents/<host>/`: `articles.json`,
`_inventory.json`, `_coverage.json` and `markdown/<sha256>.md`. Every folder under
`data/documents/` is a hostname. `articles.json` and `_inventory.json` split into
numbered chunks when they would exceed 10 MB. `data/documents-index.json` is the
compact root index of hosts, counts, status, sizes and paths. See
[hosts](hosts.md) for the layout, id rule and source rules.

```sh
npm run scrape -- --list
npm run stealthpanda:up
npm run scrape
npm run stealthpanda:down
npm run scrape -- workday.students.ubc.ca
npm run check:documents
npm run check:documents -- --summary
npm run check:documents -- workday.students.ubc.ca
npm run check:documents -- --changed
```

With no hosts, `scrape` selects sources whose coverage does not yet carry the
settled `combined-links-v1` pipeline. Named hosts run even when they already carry
that record. Rejected, inactive and retired hosts are skipped; a named host outside
the active sources is an error. Curated overrides and mirrors live in
[`src/scrape/hosts.ts`](../src/scrape/hosts.ts) and
[`src/scrape/mirrors.ts`](../src/scrape/mirrors.ts); registered hostnames,
rejections and inactive hosts live in
[`src/scrape/host-list.json`](../src/scrape/host-list.json). Uncurated registered
hosts use the shared `auto` strategy and public page scope.

Every page is requested over plain HTTP first. Failed requests and pages without
server-rendered text can be retried through
[Stealthpanda](https://github.com/ChakornK/stealthpanda) when it is reachable;
otherwise the failure is recorded in the host inventory. Discovery uses declared
roots, sitemaps, CMS endpoints and in-page links. `robots.txt` supplies a capped
crawl delay and advertised sitemaps; disallow rules are not enforced.

Keep response caches outside the repository at
`$UBC_TMP_ROOT/ubc-unified-data/state/scrape/cache/`. Use an absolute external
parent without symlinks; the default parent is `$HOME/Projects/ubc-tmp`. Cached
responses preserve retrieval timestamps. Missing mirrored bodies can be filled
from public pages; structured tables and snapshot dates remain unchanged.

The shared page scope in [`src/scrape/scope.ts`](../src/scrape/scope.ts) excludes
attachments, authentication/administration/search/taxonomy routes, individual
profile and event records, and navigation interstitials. Curated sources can add
path scope, selectors or source strategies; change the shared scope when a rule
applies to many hosts.

Resolve relative and unambiguous bare-host/email links. Sanitize executable markup,
event attributes, forms and unsafe URLs; validate Markdown tokens/destinations.
Follow the [document contract](querying.md#document-contract).

## Add a collector or host

### Structured collector

Add or update a collector under [`src/collectors/`](../src/collectors/) and
register it in [`src/collectors/index.ts`](../src/collectors/index.ts). Confirm
its published columns, grain, provenance and source limits in
[`src/documents/public-facts.ts`](../src/documents/public-facts.ts) when it
feeds undergraduate facts.

### Host source

Usually no code change is needed: add a hostname to
[`src/scrape/host-list.json`](../src/scrape/host-list.json), or add a curated
entry in [`src/scrape/hosts.ts`](../src/scrape/hosts.ts) when the site needs a
special strategy, roots, selectors, scope or mirror definition. Retired,
off-topic and inactive hosts are skipped by `scrape`.

## Verification

Portable Linux prerequisites: Node 24+ and Poppler (`pdftotext`). Use a private
external workspace without symlinks. Freeze source and package inputs during
producer-sensitive tests; disable runtime/transpiler caches.

```sh
UBC_TMP_ROOT=$(mktemp -d "$HOME/ubc-check.XXXXXX") || exit 1
export UBC_TMP_ROOT
export TMPDIR="$UBC_TMP_ROOT/tmp"
install -d -m 700 "$TMPDIR"
export TSX_DISABLE_CACHE=1 NODE_DISABLE_COMPILE_CACHE=1
npm ci
npm test -- --no-file-parallelism --maxWorkers=1
npx tsc --noEmit
npm run lint
npm run format:check
npm run check:documents
npm run validate:facts
npm run validate:coverage
```

Add `--summary` to a validator to print a Markdown summary instead of JSON. GitHub
CI appends that output to the workflow run summary.

`check:documents` validates folder layout, hostnames, row fields, URL-based ids,
safe Markdown bodies, hashes, links, source references, alternate URLs, global URL
uniqueness, inventory field types and accounting, coverage metadata and counts,
and the root documents index. `--changed` checks hosts with uncommitted changes
under `data/documents/`.

`validate:coverage` reads the Vancouver calendar, every host article index and
[`src/scrape/host-notes.ts`](../src/scrape/host-notes.ts). It requires a crawled
calendar program or a mapped host source for each faculty and school, crawled
references for each department, body content for each program, content for every
study level it declares, and a crawled article for every program linked from the
graduate degree directory. Every registered host must have articles or an
evidence-backed disposition; a dropped host must be absent from the registry, a
stored host folder must be registered or a documented dropped source, and a
duplicate's canonical host must have articles. It exits non-zero when any of those
is missing or when an Okanagan host is admitted. See
[the coverage census](coverage-census.md#verification).
