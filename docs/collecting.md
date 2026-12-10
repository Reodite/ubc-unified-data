# Collecting and maintaining data

Use Node 24+ and `npm ci`. See [consumer contracts](querying.md) and the
[host workflow](hosts.md). Find sources in the [collector registry](../src/collectors/index.ts),
[prose sources](../src/prose/sources.ts) and [mirrors](../src/prose/mirrors.ts);
find published tables/articles in the [structured](../data/catalog.json) and
[prose](../data/prose/_catalog.json) catalogs.

## Structured refresh

```sh
npm run update -- --list
npm run update
npm run update -- courses events
npm run update -- --skip people
npm run update -- housing libraries support policies --workers 3 --min-interval 300
npm run update -- bookings
npm run validate:undergrad
```

Defaults: `--workers 8`, `--timeout 60` seconds, `--min-interval 0` milliseconds.
Repeat `--skip` to omit groups. Failed groups retain prior manifest datasets;
other groups continue, then the command exits nonzero. Successful groups prune
unwritten files. Housing, libraries, support and policies fetch before writing.
Each run rebuilds `data/catalog.json` and `data/manifest.json`. Either index is
split into numbered chunks with a pointer file once it would exceed 10 MB.
The manual [sync workflow](../.github/workflows/sync.yml) runs structured refreshes;
it has no schedule and excludes prose/host collection.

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
under [admission and scope](hosts.md#admission-and-scope).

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

## Prose collection

```sh
npm run list:prose
npm run stealthpanda:up
npm run scrape
npm run stealthpanda:down
npm run validate:prose
npm run validate:prose -- workday learning-technology
```

Every known host is classified in the probed
[`data/prose/_host-tiers.json`](../data/prose/_host-tiers.json): `http` hosts answer
ordinary requests, `browser` hosts need rendering, and `dead` hosts record why they
cannot be crawled. `npm run probe:hosts` re-probes every host with an ordinary request
first and renders only hosts that answer with a bot wall, a rate limit, a timeout or a
JavaScript-only page; hosts that still fail are recorded as dead with the reason, and
owner-rejected hosts are excluded by policy. A host whose crawl produced no articles is
recorded dead by that crawl, and later probes keep that reason instead of reclassifying
the host from transport alone. `npm run scrape` reads that index and crawls the http
and browser tiers in one pass: every page is requested over plain HTTP first, and a
page is retried through [Stealthpanda](https://github.com/ChakornK/stealthpanda), a
Chrome-spoofing fork of the upstream browser engine, when the request fails or the
response carries no server-rendered text. A run with no reachable browser keeps plain
HTTP and records the failures. Discovery (sitemaps and CMS APIs) still uses ordinary
requests; `robots.txt` supplies a capped crawl delay and advertised sitemaps, and its
disallow rules are not enforced. Every source seeds discovery from its declared roots
and homepage, then follows the links on each fetched page, so a missing or partial
sitemap does not bound the inventory. The scrape names its hosts on the command line
(`npm run scrape -- english.ubc.ca`) or covers every live host when given none; a dead
host is an error. `list:prose` prints every source with its tier. Start the browser with
`npm run stealthpanda:up` (loopback `127.0.0.1:9222`); `UBC_STEALTHPANDA_ENDPOINT`
points the scraper at another endpoint. A full pass is large: the inventories hold
hundreds of thousands of URLs across both categories, so plan for long runs and a warm
response cache.

The pinned image's own CMD is exactly
`serve --host 0.0.0.0 --port 9222 --log-level info`, which the compose file relies
on instead of overriding it, and Chrome fingerprint spoofing is built in, so there
is no `--stealth` flag. The published amd64 binary is compiled
for x86-64-v3 (AVX2) and exits with `SIGILL` on older CPUs; check with
`grep -m1 avx2 /proc/cpuinfo`. Confirm readiness with
`curl -fsS http://127.0.0.1:9222/json/version` before starting a browser scrape.

`scrape` runs three source workers. It uses a 30-second request timeout, a 500 ms minimum
interval per origin, raised to the robots crawl delay, which is capped at eight
seconds. A disallow rule is ignored. An advertised sitemap seeds discovery, but the
usual `sitemap.xml` and `wp-sitemap.xml` roots are still tried because a robots file
need not list every sitemap. Allow ten seconds for
myBCom; do not run simultaneous crawlers against one host. Limits: 25 MB per
response, ten visited URLs per redirect chain. Violations fail.

Curated sources cover student and shared-service hosts from their declared
WordPress, Drupal or sitemap inventories. Every host in
`data/official-hosts.json` also contributes one derived source, so collecting a
faculty host publishes its prose without another source definition. Derived
sources use the `auto` strategy: they exhaust sitemap, WordPress and Drupal
discovery and record absent optional CMS APIs as notes rather than failures. Every
source also seeds discovery with the links on its landing pages, and the crawl keeps
following links from each page it fetches, so a sitemap or CMS API that omits a page
does not hide it. Set `followLinks: false` to keep a source to its declared roots.

`publicProseScope` in `src/prose/scope.ts` is the only content policy: it excludes
attachments, authentication/administration/search/taxonomy routes, individual
profile and event records, and navigation interstitials. Do not add per-host path
rules; when a route category is wrong for every host, change the scope.

Keep private caches at `$UBC_TMP_ROOT/ubc-unified-data/state/source-prose/cache/`.
Use an absolute external parent without symlinks; the default parent is
`$HOME/Projects/ubc-tmp`. Reuse lasts 24 hours and retains retrieval timestamps;
`--refresh` requests new observations. See [workspace rules](hosts.md#private-acquisition-and-replay).
Missing mirror bodies can use public pages unless `--no-fill-missing`; preserve
structured tables and original snapshot dates.

Retain public article prose across campuses. Exclude profiles, student records,
auth endpoints and binaries. `data/prose/_failures.json` records discovered URLs
that could not be scraped, grouped by host and reason. Its `blocked` flag marks
rate limits, access interstitials, robots restrictions and timeouts; check it
before rerunning a host. Pages that redirect to the UBC CWL single sign-on are
not failures: `data/prose/_signin-blacklist.json` lists them per host with the
sign-in target, and a crawl skips each listed page without a request. Retain source dates; apply no article-count or date
cutoff. Audience is declared per source: curated student sources publish
`undergraduate_and_shared`, derived faculty sources publish
`public_institutional`. Campus stays `null` unless the source declares it.

Validate WordPress totals, JSON:API cursors/identities and sitemaps. Prose Drupal
pagination follows advancing cursors through short/empty permission-filtered
batches without fetching omitted records. Arts theme-prefixed REST output requires
a complete trailing JSON array matching header totals.

Resolve relative and unambiguous bare-host/email links. Sanitize executable markup,
event attributes, forms and unsafe URLs; validate Markdown tokens/destinations.
Retain collapsed panels, Drupal landing sections, myBCom panes and admissions
page-builder sections. Follow the [article contract](querying.md#prose-article-contract).

Commit a sweep as one change. When the uncommitted work is collected host data and
the tip commit is the collect commit that the data extends, amend that tip commit
with `git commit --amend` and fold its census and zero-explanation edits into the
same commit. Do not add a second collect commit and do not follow a collect commit
with a separate `docs:` commit for the same sweep. Amend only a collect commit;
when the tip carries unrelated work, make a new signed collect commit instead.

## Add a collector or host

### Structured collector

Implement a `CollectorDescriptor` class in `src/collectors/`, call `register` from
`src/core/registry.ts`, and import the module once in `src/collectors/index.ts`.
Use `collect(http, out)` with `Http` and `Output` from `src/core/`.
Import shared mechanics from `src/core/`, CMS/DOM helpers from `src/scraping/`,
and document shaping from `src/documents/source.ts`; importing another collector
can register unrelated sources. Use `scraping/javascript.ts` for inline datasets
without executing publisher scripts.

Write through `Output.table`, `.json`, `.csv` or `.raw` for manifest accounting.
Call `out.describe(stem, { grain, columns, joins })` with the table's stem for both
exports. Preserve source fields beside derivations; require evidence for joins.

### Declared host scrapers

Use `src/host-scrapers/declarations/generic-hosts.json` for hosts without special extraction;
keep it sorted and unique. For distinct boundaries, normalization or evidence,
add an entry to `src/host-scrapers/declarations/hosts.json`. The registry builds it from the
declared `engine` (`wordpress` or `drupal-faq`). Shared normalizers live in
`src/host-scrapers/normalizers/`; shared extractors live in
`src/host-scrapers/engines/`.

Shared engines use `defineWordpressHost` and `defineHtmlHost` from
`src/host-crawl/hosts/scraper.ts`. A declaration selects an engine and supplies the
host's selectors, scope and branding. Extend a shared engine or normalizer when a
group of hosts needs new behavior; do not add a module for one host.
Preserve claims/links under the [text contract](hosts.md#text-and-provenance).
Use `pageUrlPolicy`/`urlExclusion` from `src/host-crawl/urls.ts`; `excludeUrl` returns
`null` or `{ code, reason }`. Branch on stable codes, not diagnostic text.

1. Add the host to `src/host-scrapers/declarations/hosts.json` for a specialized declaration, or
   to `generic-hosts.json` for generic extraction. The registry loads both lists;
   do not edit the registry or duplicate it in the batch publisher.
2. Review official identity, public article scope, campus restrictions, rejections
   and access controls. Save authority, rationale and source evidence in
   `src/host-scrapers/routing/<prefix>/`. Registration grants no admission; missing policy
   blocks publication. Keep source discovery/exclusion evidence in
   `src/host-scrapers/policies/`.
3. Test content boundaries, homepage evidence, exclusions and transformations.
   Generic registration alone needs no bespoke module/fixture.
4. Acquire, replay without network fallback, validate complete output and
   [publish through the host workflow](hosts.md#publication-and-verification).
   `BatchPublisher` owns reviewed Git targets, staging, commits and push receipts;
   keep publication separate from collection and admission.

## Verification

Portable Linux prerequisites: Node 24+, Poppler (`pdftotext`) and util-linux
(`prlimit`). Use a private external workspace without symlinks. Freeze source and
package inputs during producer-sensitive tests; disable runtime/transpiler caches.

```sh
UBC_TMP_ROOT=$(mktemp -d "$HOME/ubc-check.XXXXXX") || exit 1
export UBC_TMP_ROOT
export TMPDIR="$UBC_TMP_ROOT/tmp"
install -d -m 700 "$TMPDIR"
export TSX_DISABLE_CACHE=1 NODE_DISABLE_COMPILE_CACHE=1
npm ci
npm run test:inventory
npm run test:portable -- --no-file-parallelism --maxWorkers=1
npx tsc --noEmit
npm run lint
npm run format:check
npm run validate:hosts -- --require-categories
npm run validate:prose
npm run validate:undergrad
npm run validate:coverage
```

Add `--summary` to a validator to print a Markdown summary instead of JSON. GitHub
CI appends that output to the workflow run summary.

Validate citations, hashes, joins, export equality, counts/sizes, safe Markdown,
body equality, inventory accounting and complete categorized host roots/article
quality. Do not format data or canonical routing policies to satisfy style checks.

`validate:coverage` reads the Vancouver calendar, every prose article envelope and
`src/prose/host-zeroes.ts`. It requires a crawled calendar program or a mapped prose
source for each faculty and school, crawled references for each department, body
content for each program, content for every study level it declares, and a crawled
article for every program linked from the graduate degree directory. Every registered
host must have articles or an evidence-backed disposition; a dropped host must be
absent from the registry, and a duplicate's canonical host must have articles. It
exits non-zero when any of those is missing or when an Okanagan host is admitted. See
[the coverage census](coverage-census.md#verification).

### Native qualification

`npm test -- --no-file-parallelism --maxWorkers=1` runs both lanes.
`test:inventory` checks their disjoint, complete selection; it executes no tests.
GitHub CI runs `test:portable`, excluding `*.native.test.ts`.

Run `npm run test:native -- --no-file-parallelism --maxWorkers=1` on a dedicated
Linux x86-64 host with Python 3 and the portable prerequisites. Native tests bind
to the host's Node build, ELF libraries and namespace permissions, so record those
in the qualification report. Missing permissions/libraries/namespaces are failures,
not skips. Do not weaken ownership, loader, filesystem or process checks.
Synthetic test handles cannot authorize the public native runtime.

Report the release commit/tree, command, result, counts, dependency hashes and
toolchain; distinguish local execution from GitHub. Portable success does not
qualify native execution. Article-only collection does not invoke the native
Markdown runtime.
