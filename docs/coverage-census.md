# UBC Vancouver coverage census

Last audited: 2026-12-06. Scope is UBC Vancouver plus UBC-wide sources shared with
Vancouver. UBC Okanagan sources (`ok.ubc.ca`, `ubco.ca`, `*.ok.ubc.ca`) are out of
scope.

Use this census to see which official surface covers each faculty, school, program
and study level, what data it publishes, and which gaps remain. The host and
routing inventories live in
[`generic-hosts.json`](../src/host-scrapers/declarations/generic-hosts.json) and
[`routing/`](../src/host-scrapers/routing/); per-source article counts come from
each `data/prose/<key>/_coverage.json`.

## Method

Three independent censuses are cross-referenced:

- **Academic units and programs**: the Vancouver academic calendar in
  [`data/academic-calendar/vancouver/`](../data/academic-calendar/vancouver/)
  lists 13 faculties, 11 schools, 83 departments, 595 program pages, 264 subjects,
  9,491 courses and 1,453 calendar pages.
- **Official hosts**: the [UBC Vancouver A-Z directory](https://www.ubc.ca/our-campuses/vancouver/directories/a-to-z.html)
  links 353 distinct `ubc.ca` hostnames. The generic registry holds 688 hostnames
  after dead and duplicate aliases were removed and canonical hosts added; three
  declared hosts bring the registered total to 691, of which 689 have a prose source
  and 2 are owner-rejected.
- **Collected prose**: 701 curated and derived sources, one per registered host
  unless a curated source covers it, each with an inventory, coverage file and
  Markdown articles. 35 sources produce no articles; each has a recorded,
  evidence-backed disposition in
  [`host-zeroes.ts`](../src/prose/host-zeroes.ts).

Reproduce the host comparison by extracting `href` hostnames from the A-Z page and
checking them against the three registries. Reproduce a source's numbers with
`npm run collect:prose -- --list` and its `_coverage.json`.

## Host census

The 25 A-Z aliases resolve to registered bare hosts and need no separate entry:
`www.allard`, `www.calendar`, `www.chem`, `www.forestry`, `www.ir.arts`,
`www.isgp`, `www.journalism`, `www.kin`, `www.learningexchange`, `www.linguistics`,
`www.midwifery`, `www.music`, `www.pair`, `www.parking`,
`www.pediatrics.med`, `www.planning`, `www.rits`, `www.sala`,
`www.scienceone`, `www.socialwork`, `www.spph`, `www.students`,
`www.vantagecollege`, `www.vpdevelopmentalumni`, `www3.botany`.

The remaining hosts are not public information sources:

| Host                                                 | Reason for exclusion                                        |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| `ok.ubc.ca`, `ihlcdp.ok.ubc.ca`                      | UBC Okanagan; out of scope.                                 |
| `blogs.ubc.ca`                                       | Shared blogging platform, not an official unit publication. |
| `cdn.ubc.ca`                                         | Asset host.                                                 |
| `www.broadcastemail.ubc.ca`, `www.campusmail.ubc.ca` | Broadcast and mail tooling.                                 |
| `about.canvas.ubc.ca`                                | Learning-management product site.                           |
| `www.itunes.ubc.ca`                                  | Retired iTunes U channel.                                   |

## Academic units

Registered hosts counts cover hosts in a unit's subdomain family, including
department and research-centre sites. Article counts are the unit's primary
curated sources; derived department sources are listed in
[`data/prose/_catalog.json`](../data/prose/_catalog.json).

| Unit                                              |                Calendar programs | Registered hosts | Primary public data                                                                                      |
| ------------------------------------------------- | -------------------------------: | ---------------: | -------------------------------------------------------------------------------------------------------- |
| Faculty of Arts                                   |                              151 |               55 | `prose:arts-advising` (1,070), `prose:economics` (472), `prose:creativewriting` (578), department hosts  |
| Faculty of Science                                |                               63 |               19 | Department hosts, including `prose:earth-ocean-atmospheric-sciences` (1,283) and `prose:zoology` (2,185) |
| Faculty of Applied Science                        |                               39 |               23 | `prose:applied-science` (1,608), `prose:biomedical-engineering` (405), engineering department hosts      |
| Faculty of Medicine                               |                               32 |               45 | `prose:medicine` (3,304), `prose:public-health` (193), clinical department hosts                         |
| Faculty of Education                              |                               21 |               17 | `prose:education` (1,707), `prose:kinesiology` (135)                                                     |
| Faculty of Commerce and Business Administration   |                               27 |                2 | `prose:sauder` (628), `prose:sauder-undergraduate` (560)                                                 |
| Faculty of Land and Food Systems                  |                               37 |                9 | `prose:land-food-systems` (1,029)                                                                        |
| Faculty of Forestry and Environmental Stewardship |                               60 |               27 | `prose:forestry` (1,543)                                                                                 |
| Faculty of Pharmaceutical Sciences                |                               13 |                2 | `prose:pharmaceutical-sciences` (481)                                                                    |
| Faculty of Dentistry                              |                               12 |                1 | `prose:dentistry` (1,131)                                                                                |
| Faculty of Graduate and Postdoctoral Studies      |                                8 |                3 | `prose:graduate-studies` (1,369), `prose:interdisciplinary-graduate` (27)                                |
| Peter A. Allard School of Law                     | law programs are faculty-advised |                1 | `prose:law` (248)                                                                                        |
| Vantage College                                   |               foundation program |                1 | `prose:vantage-college` (94)                                                                             |
| School of Architecture and Landscape Architecture |                               35 |                3 | `prose:sala` (474), `prose:planning` (149), `prose:scarp` (294)                                          |
| School of Music                                   |                               21 |                1 | `prose:music` (83)                                                                                       |
| School of Information                             |                               15 |                1 | `prose:information-school` (36)                                                                          |
| Vancouver School of Economics                     |                               14 |                3 | `prose:economics` (472)                                                                                  |
| School of Kinesiology                             |                               13 |                3 | `prose:kinesiology` (135)                                                                                |
| School of Nursing                                 |                                7 |                3 | `prose:nursing` (106)                                                                                    |
| School of Population and Public Health            |                                7 |                1 | `prose:public-health` (193)                                                                              |
| School of Social Work                             |                                6 |                1 | `prose:social-work` (390)                                                                                |
| School of Audiology and Speech Sciences           |                                6 |                1 | `prose:audiology-speech` (80)                                                                            |
| School of Journalism, Writing and Media           |                                5 |                2 | `prose:journalism` (97)                                                                                  |
| School of Biomedical Engineering                  |                                1 |                1 | `prose:biomedical-engineering` (405)                                                                     |
| School of Community and Regional Planning         |                                1 |                3 | `prose:planning` (149), `prose:scarp` (294)                                                              |
| School of Creative Writing                        |                                1 |                1 | `prose:creativewriting` (578)                                                                            |

Colleges and shared academic programs publish outside the faculty tables:

| Unit                         | Public data                                           |
| ---------------------------- | ----------------------------------------------------- |
| Green College                | `prose:www.greencollege.ubc.ca` (61)                  |
| St. John's College           | `prose:stjohns.ubc.ca` (31)                           |
| Emeritus College             | `prose:emerituscollege.ubc.ca` (144)                  |
| Co-operative Education       | `prose:coop.ubc.ca` (29), specialized host collection |
| Data Science                 | `prose:data-science` (25)                             |
| Health Leadership and Policy | `prose:health-leadership` (7)                         |

## Study levels

| Study level                             | Official sources                                                    | Public data                                                                           |
| --------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Undergraduate admission                 | `you.ubc.ca`, `calendar.ubc.ca`, `undergraduatescholarships.ubc.ca` | `admissions`, `academic-calendar`, `finances`                                         |
| Undergraduate programs and requirements | `calendar.ubc.ca`, faculty hosts                                    | 595 program pages, 9,491 courses, degree requirements                                 |
| Graduate programs and admission         | `www.grad.ubc.ca`, `isgp.ubc.ca`, faculty hosts                     | `prose:graduate-studies`, `prose:interdisciplinary-graduate`, `academic-calendar`     |
| Postdoctoral appointments               | `www.grad.ubc.ca`, `postdocs.ubc.ca`                                | Prose and `academic-calendar`                                                         |
| Post-MD residency and fellowship        | `postgrad.med.ubc.ca`, `emresidency.med.ubc.ca`, program hosts      | All 66 residency programs and all 7 AFC fellowship pages, each with a crawled article |
| Professional and continuing studies     | `extendedlearning.ubc.ca`, `apscpp.ubc.ca`, faculty hosts           | `prose:extended-learning`, `prose:health-leadership`, `academic-calendar`             |
| Co-operative education                  | `coop.ubc.ca`, faculty hosts                                        | `prose:coop.ubc.ca`, `prose:arts-advising`, `prose:applied-science`                   |
| Non-degree, visiting and exchange study | `calendar.ubc.ca`, `you.ubc.ca`, `www.grad.ubc.ca`                  | `academic-calendar` pages and dates                                                   |

## Services, admissions and institutional data

| Surface                                 | Official sources                                                                           | Public data                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Admissions and registration             | `you.ubc.ca`, `students.ubc.ca`, `calendar.ubc.ca`                                         | `admissions`, `academic-calendar`, `prose:student-services`    |
| Tuition, fees, awards and financial aid | `students.ubc.ca`, `undergraduatescholarships.ubc.ca`, `www.grad.ubc.ca`, `finance.ubc.ca` | `finances`, `prose:student-services`, `prose:graduate-studies` |
| Library                                 | `library.ubc.ca`, branch library hosts, `answers.library.ubc.ca`                           | `libraries`, `prose:library`                                   |
| Student services and wellbeing          | `students.ubc.ca`, `health.ubc.ca`, `thrive.ubc.ca`                                        | `prose:student-services`, `student-support`                    |
| Housing and campus services             | `vancouver.housing.ubc.ca`, `food.ubc.ca`, `parking.ubc.ca`                                | `housing`, `campus-services`                                   |
| Governance and policy                   | `senate.ubc.ca`, `bog.ubc.ca`, `www.universitycounsel.ubc.ca`, `president.ubc.ca`          | Host prose collections, `policies`                             |

## Gap register

Every gap found by the censuses is either closed by collected data or deferred
with a reason.

| Gap                                           | Evidence                                                                                                                                                                                              | Resolution                                                                                                                                                                                                                               |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgraduate medical residency programs       | The PGME training-programs page links 66 specialty and sub-specialty program pages. Seventeen linked programs had no prose source; Emergency Medicine and Geriatrics needed new hosts or crawl rules. | Closed: registered 14 hosts, added a curated Geriatrics source and 1,615 articles. The roster lives in [`pgme.ts`](../src/coverage/pgme.ts); every linked program resolves to a crawled article.                                         |
| Area of Focused Competence fellowships        | The AFC page links eight programs. Seven point at HTML program pages; Transfusion Medicine links a PDF only.                                                                                          | Closed for the seven HTML programs, which already resolve to crawled articles. Transfusion Medicine is recorded as attachment-only because the prose lane excludes PDFs.                                                                 |
| Graduate program catalogue                    | `www.grad.ubc.ca` scope matched three exact paths; 10,883 excluded URLs included every graduate degree program page.                                                                                  | Closed: scope covers program, admission, funding, supervision, current-student and awards sections; 1,372 articles collected, including the three paginated directory pages. All 356 programs linked from the directory have an article. |
| Music program and audition pages              | 39 program URLs excluded because they sit outside `programs`; `/degree-programs/`, `/diplomas`, `/dual-degrees` and root program pages were dropped.                                                  | Closed: added sections and named root pages; 83 articles.                                                                                                                                                                                |
| Nursing admission and program pages           | Flat site kept 81 of 991 URLs; BSN, MSN and PhD admission pages are root slugs outside the section list.                                                                                              | Closed: named root pages added; 106 articles.                                                                                                                                                                                            |
| iSchool degree pages                          | `/degree/...` sat outside the section list while `/programs` was admitted.                                                                                                                            | Closed: `degree` section added; 36 articles.                                                                                                                                                                                             |
| Earth, Ocean and Atmospheric Sciences         | Sitemap served 1,769 `http://default/...` URLs, so 1,768 rows were rejected as another host and one article was collected.                                                                            | Closed: curated source crawls the live site from its homepage; 1,283 articles. Two linked NetCDF/VTK course files are classified as attachments rather than fetch failures.                                                              |
| Zoology                                       | Sitemap served `http://www.zoology.ubc.ca/...`; 6,172 rows were unavailable and one article was collected. The host now serves `https://zoology.ubc.ca/`.                                             | Closed: canonical host registered and curated source added; 2,185 articles; `www` entry marked retired.                                                                                                                                  |
| Library main site                             | `www.library.ubc.ca` returns an anti-bot page to unauthenticated requests.                                                                                                                            | Deferred: structured `libraries` data and `prose:library` cover branch catalogues and Ask Us answers; the main site's prose requires access the collector does not have.                                                                 |
| Crawl-delayed and blocked hosts               | `HOST_REJECTIONS` records hosts that refuse automated collection or declare crawl delays that make public collection impractical.                                                                     | Deferred by policy: hostname, scope rule and reason are committed, so re-crawls stay deterministic.                                                                                                                                      |
| UBC Okanagan                                  | `ok.ubc.ca` and `*.ok.ubc.ca` appear in the A-Z directory and cross-link from UBC-wide pages.                                                                                                         | Out of scope: filtered by `HOST_REJECTIONS` and the catalog campus rule.                                                                                                                                                                 |
| Infrastructure hosts                          | `cdn`, `canvas`, broadcast mail, iTunes U and blogs.                                                                                                                                                  | Not public unit information; no collection.                                                                                                                                                                                              |
| Authenticated applications and dynamic search | Course registration, Workday tasks and program search tools require a session or JavaScript interaction.                                                                                              | Not collected: the dataset keeps public HTML and structured calendar/course exports.                                                                                                                                                     |

## Verification

`npm run validate:coverage` proves the census against the committed data and runs in
CI. It reads `data/academic-calendar/vancouver/`, every prose article envelope and
`src/prose/host-zeroes.ts`, and fails when:

- a faculty, school or program-attributed unit has neither a crawled calendar program
  nor articles from its mapped prose source;
- a calendar program has no body text, no official study level, no faculty attribution,
  or a URL outside `vancouver.calendar.ubc.ca`;
- a department term is not referenced by crawled calendar prose, course or subject text;
- a declared study level has no crawled calendar programs or named source articles;
- a registered host has no articles and no recorded disposition, a duplicate
  disposition names a canonical host with no articles, or a dropped host is still
  registered;
- a program linked from the graduate degree directory has no crawled article or sits
  outside `www.grad.ubc.ca`;
- a residency program or AFC fellowship linked from its PGME directory has no
  crawled article, or its program or article URL sits on a non-UBC or Okanagan host;
- a prose host belongs to UBC Okanagan or outside `ubc.ca`, or a calendar page is not on the Vancouver calendar.

Law and Vantage College publish no calendar program pages; the report maps them to
`law` and `vantage-college` prose. Postdoctoral and continuing studies map to
`postdocs.ubc.ca` and `extended-learning`. Professional programs are the calendar
programs whose titles name a professional master's or non-PhD doctorate; the PhD and
research master's degrees form the graduate level.

The graduate proof enumerates program links from the unpaginated directory, its
numbered pages and the faculty-administered list, then requires each link to have a
crawled article. It also requires every program page in the site inventory to be
linked from the directory and every numbered directory page to be collected, so a
broken crawl cannot shrink the check. `preservePage` on the graduate source keeps the
directory's page queries, which the publisher's canonical omits. Host dispositions classify each
zero-article host as defunct, duplicate, non-Vancouver, non-UBC, restricted or
no-content; `dropped` entries were removed from the registry, and duplicate entries
must name a canonical host that has articles.

## Determinism

Scope changes only reclassify inventory rows; they do not bypass the exclusion
lists. Pages that must stay out of a source go through `PAGE_REJECTIONS` or
`HOST_REJECTIONS` with a rule and reason, and `publicProseScope` applies them to
every source, including derived hosts and link discovery.

Re-crawling a source reproduces identical content files. After a crawl, compare
the source directory with its previous state:

```sh
git diff --stat -- data/prose/<key>
sha256sum data/prose/<key>/*
```

`generated_at` in the index files and the per-source `updated_at` change on every
run; article files, `_inventory.json`, `_coverage.json` and `articles.json` do not.

## Limits

Program counts come from published calendar pages, not from an admissions
catalogue, and a handful of units publish program requirements only in
departmental PDFs. The PGME page text counts 74 specialty programs; its directory
links 66 unique program pages, which the residency check tracks. The AFC directory's
Transfusion Medicine fellowship publishes only a PDF, so it has no prose article.
Authenticated applications, JavaScript-only search and
unlinked pages are not covered. Match a source's `_coverage.json` against its
declared inventory before treating an article count as exhaustive.
