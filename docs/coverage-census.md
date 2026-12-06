# UBC Vancouver coverage census

Last audited: 2026-12-06. Scope is UBC Vancouver plus UBC-wide sources shared with
Vancouver. UBC Okanagan material is out of scope at every level: Okanagan hosts
(`ok.ubc.ca`, `ubco.ca`, `okanagan.ubc.ca`, `smp.med.ubc.ca`), Okanagan paths and
titles, and `okanagan` campus rows. The ingest scope rejects all of them and the
coverage validator fails on any surviving article.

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
  links 343 distinct `ubc.ca` hostnames. The generic registry holds 699 hostnames
  after dead and duplicate aliases were removed and canonical hosts added; three
  declared hosts bring the registered total to 702, of which 667 have crawled prose
  and 35 carry a recorded disposition.
- **Collected prose**: 707 curated and derived sources, one per registered host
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

### Discovery audit

The A-Z page linked 343 distinct `ubc.ca` hostnames at this audit. The 64 absent
from the registry are all accounted for:

| Category                | Hosts | Explanation                                                                                                           |
| ----------------------- | ----: | --------------------------------------------------------------------------------------------------------------------- |
| Defunct or dropped      |    36 | DNS failure, TLS failure, HTTP 410, or a redirect to the CMS request form; recorded as `dropped` in `host-zeroes.ts`. |
| Duplicate aliases       |    20 | Same content as a named canonical host, such as `kin.ubc.ca` to `kin.educ.ubc.ca`.                                    |
| Non-UBC redirect        |     1 | `brain.ubc.ca` serves `centreforbrainhealth.ca`, which is outside `ubc.ca`.                                           |
| UBC Okanagan            |     2 | `ok.ubc.ca` and `ihlcdp.ok.ubc.ca`; out of scope.                                                                     |
| Infrastructure or alias |     5 | `about.canvas`, `blogs`, `cdn`, `itunes` and the `www3.botany` alias.                                                 |

`graduation.ubc.ca` and `magazine.alumni.ubc.ca` are official Vancouver sites
that the A-Z page does not list. Both are now registered and collected. Mining
the dataset's own outbound links surfaced further unregistered official hosts:
the canonical `vancouver.calendar.ubc.ca`, `goglobal.ubc.ca` and
`vancouver.housing.ubc.ca` (already crawled under their sources, now registered),
plus `wpl.ubc.ca` (283 articles), `opl.educ.ubc.ca` (372), `coop.apsc.ubc.ca`
(100), `irshdc.ubc.ca` (152) and `writing.library.ubc.ca` (46), each newly
registered with its own curated source. `wellbeing.ubc.ca` is registered against
its existing 5-article mirror.

## Academic units

Registered hosts counts cover hosts in a unit's subdomain family, including
department and research-centre sites. Article counts are the unit's primary
curated sources; derived department sources are listed in
[`data/prose/_catalog.json`](../data/prose/_catalog.json).

| Unit                                              |                Calendar programs | Registered hosts | Primary public data                                                                                       |
| ------------------------------------------------- | -------------------------------: | ---------------: | --------------------------------------------------------------------------------------------------------- |
| Faculty of Arts                                   |                              151 |               55 | `prose:arts-advising` (1,070), `prose:economics` (472), `prose:creativewriting` (578), department hosts   |
| Faculty of Science                                |                               63 |               19 | Department hosts, including `prose:earth-ocean-atmospheric-sciences` (1,283) and `prose:zoology` (2,185)  |
| Faculty of Applied Science                        |                               39 |               24 | `prose:applied-science` (1,564), `prose:applied-science-coop` (100), `prose:biomedical-engineering` (405) |
| Faculty of Medicine                               |                               32 |               45 | `prose:medicine` (3,304), `prose:public-health` (193), clinical department hosts                          |
| Faculty of Education                              |                               21 |               18 | `prose:education` (1,696), `prose:kinesiology` (135), `prose:professional-learning` (372)                 |
| Faculty of Commerce and Business Administration   |                               27 |                2 | `prose:sauder` (628), `prose:sauder-undergraduate` (560)                                                  |
| Faculty of Land and Food Systems                  |                               37 |                9 | `prose:land-food-systems` (1,029)                                                                         |
| Faculty of Forestry and Environmental Stewardship |                               60 |               27 | `prose:forestry` (1,543)                                                                                  |
| Faculty of Pharmaceutical Sciences                |                               13 |                2 | `prose:pharmaceutical-sciences` (481)                                                                     |
| Faculty of Dentistry                              |                               12 |                1 | `prose:dentistry` (1,131)                                                                                 |
| Faculty of Graduate and Postdoctoral Studies      |                                8 |                3 | `prose:graduate-studies` (1,369), `prose:interdisciplinary-graduate` (27)                                 |
| Peter A. Allard School of Law                     | law programs are faculty-advised |                1 | `prose:law` (248)                                                                                         |
| Vantage College                                   |               foundation program |                1 | `prose:vantage-college` (94)                                                                              |
| School of Architecture and Landscape Architecture |                               35 |                3 | `prose:sala` (474), `prose:planning` (149), `prose:scarp` (294)                                           |
| School of Music                                   |                               21 |                1 | `prose:music` (83)                                                                                        |
| School of Information                             |                               15 |                1 | `prose:information-school` (36)                                                                           |
| Vancouver School of Economics                     |                               14 |                3 | `prose:economics` (472)                                                                                   |
| School of Kinesiology                             |                               13 |                3 | `prose:kinesiology` (135)                                                                                 |
| School of Nursing                                 |                                7 |                3 | `prose:nursing` (106)                                                                                     |
| School of Population and Public Health            |                                7 |                1 | `prose:public-health` (193)                                                                               |
| School of Social Work                             |                                6 |                1 | `prose:social-work` (390)                                                                                 |
| School of Audiology and Speech Sciences           |                                6 |                1 | `prose:audiology-speech` (80)                                                                             |
| School of Journalism, Writing and Media           |                                5 |                2 | `prose:journalism` (97)                                                                                   |
| School of Biomedical Engineering                  |                                1 |                1 | `prose:biomedical-engineering` (405)                                                                      |
| School of Community and Regional Planning         |                                1 |                3 | `prose:planning` (149), `prose:scarp` (294)                                                               |
| School of Creative Writing                        |                                1 |                1 | `prose:creativewriting` (578)                                                                             |

### Credential families

| Family                             | Evidence                                                                                                                                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bachelor's degrees                 | BA, BSc, BCom, BEd, BFA, BMus, BSN, BSc(Pharm), BMLSc, BSW and BKin program pages; 464 undergraduate programs.                                                                                                                |
| Professional doctorates            | MD, DMD and JD; 36 professional programs.                                                                                                                                                                                     |
| Master's degrees                   | MA, MSc, MEd, MFA, MMus, MSW, MBA, MM, MPPGA, MArch, MLA, MRP, MDS and MHLP; 93 master's program pages and 356 graduate-directory programs.                                                                                   |
| Doctoral degrees                   | PhD; 20 doctoral program pages and the graduate-directory programs.                                                                                                                                                           |
| Diplomas and certificates          | 9 diploma and 42 certificate program pages.                                                                                                                                                                                   |
| Residency and clinical fellowships | 66 PGME residency programs and 7 Area of Focused Competence fellowships, each with a crawled article.                                                                                                                         |
| Continuing and exchange study      | `prose:extended-learning` (250), `prose:workplace-learning` (283), `prose:professional-learning` (372), `prose:health-leadership` (7) and `prose:go-global` (560), validated as the `continuing` and `exchange` study levels. |

Colleges and shared academic programs publish outside the faculty tables:

| Unit                                                  | Public data                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Green College                                         | `prose:www.greencollege.ubc.ca` (61)                                                     |
| St. John's College                                    | `prose:stjohns.ubc.ca` (31)                                                              |
| Emeritus College                                      | `prose:emerituscollege.ubc.ca` (144)                                                     |
| Co-operative Education                                | `prose:coop.ubc.ca` (29), `prose:science-coop` (145), `prose:applied-science-coop` (100) |
| Workplace Learning                                    | `prose:workplace-learning` (283)                                                         |
| Education professional learning                       | `prose:professional-learning` (372)                                                      |
| Writing and Scholarly Communication                   | `prose:writing-centre` (46)                                                              |
| Indian Residential School History and Dialogue Centre | `prose:irshdc` (152)                                                                     |
| Data Science                                          | `prose:data-science` (25)                                                                |
| Health Leadership and Policy                          | `prose:health-leadership` (7)                                                            |

## Study levels

| Study level                             | Official sources                                                                           | Public data                                                                                                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Undergraduate admission                 | `you.ubc.ca`, `calendar.ubc.ca`, `undergraduatescholarships.ubc.ca`                        | `admissions`, `academic-calendar`, `finances`                                                                                        |
| Undergraduate programs and requirements | `calendar.ubc.ca`, faculty hosts                                                           | 595 program pages, 9,491 courses, degree requirements                                                                                |
| Graduate programs and admission         | `www.grad.ubc.ca`, `isgp.ubc.ca`, faculty hosts                                            | `prose:graduate-studies`, `prose:interdisciplinary-graduate`, `academic-calendar`                                                    |
| Postdoctoral appointments               | `www.grad.ubc.ca`, `postdocs.ubc.ca`                                                       | Prose and `academic-calendar`                                                                                                        |
| Post-MD residency and fellowship        | `postgrad.med.ubc.ca`, `emresidency.med.ubc.ca`, program hosts                             | All 66 residency programs and all 7 AFC fellowship pages, each with a crawled article                                                |
| Professional and continuing studies     | `extendedlearning.ubc.ca`, `apscpp.ubc.ca`, `wpl.ubc.ca`, `opl.educ.ubc.ca`, faculty hosts | `prose:extended-learning`, `prose:workplace-learning`, `prose:professional-learning`, `prose:health-leadership`, `academic-calendar` |
| Co-operative education                  | `coop.ubc.ca`, `coop.apsc.ubc.ca`, `sciencecoop.ubc.ca`, faculty hosts                     | `prose:coop.ubc.ca`, `prose:applied-science-coop`, `prose:science-coop`, `prose:arts-advising`, `prose:applied-science`              |
| Non-degree, visiting and exchange study | `calendar.ubc.ca`, `you.ubc.ca`, `www.grad.ubc.ca`, `goglobal.ubc.ca`                      | `academic-calendar` pages and dates; `prose:go-global` (560), validated as the `exchange` level                                      |

## Services, admissions and institutional data

| Surface                                 | Official sources                                                                           | Public data                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Admissions and registration             | `you.ubc.ca`, `students.ubc.ca`, `calendar.ubc.ca`                                         | `admissions`, `academic-calendar`, `prose:student-services`           |
| Tuition, fees, awards and financial aid | `students.ubc.ca`, `undergraduatescholarships.ubc.ca`, `www.grad.ubc.ca`, `finance.ubc.ca` | `finances`, `prose:student-services`, `prose:graduate-studies`        |
| Library                                 | `library.ubc.ca`, branch library hosts, `answers.library.ubc.ca`                           | `libraries`, `prose:library`                                          |
| Student services and wellbeing          | `students.ubc.ca`, `health.ubc.ca`, `thrive.ubc.ca`                                        | `prose:student-services`, `student-support`                           |
| Housing and campus services             | `vancouver.housing.ubc.ca`, `food.ubc.ca`, `parking.ubc.ca`                                | `housing`, `campus-services`                                          |
| Governance and policy                   | `senate.ubc.ca`, `bog.ubc.ca`, `www.universitycounsel.ubc.ca`, `president.ubc.ca`          | Host prose collections, `policies`                                    |
| Convocation and graduation              | `graduation.ubc.ca`, `ceremonies.ubc.ca`                                                   | `prose:graduation` (113)                                              |
| UBC Magazine and alumni features        | `magazine.alumni.ubc.ca`, `www.alumni.ubc.ca`                                              | `prose:alumni-magazine` (1,534), `prose:www.alumni.ubc.ca` (220)      |
| Workplace and professional learning     | `wpl.ubc.ca`, `opl.educ.ubc.ca`                                                            | `prose:workplace-learning` (283), `prose:professional-learning` (372) |
| Writing support and dialogue centres    | `writing.library.ubc.ca`, `irshdc.ubc.ca`                                                  | `prose:writing-centre` (46), `prose:irshdc` (152)                     |

## Gap register

Every gap found by the censuses is either closed by collected data or deferred
with a reason.

| Gap                                           | Evidence                                                                                                                                                                                              | Resolution                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgraduate medical residency programs       | The PGME training-programs page links 66 specialty and sub-specialty program pages. Seventeen linked programs had no prose source; Emergency Medicine and Geriatrics needed new hosts or crawl rules. | Closed: registered 14 hosts, added a curated Geriatrics source and 1,615 articles. The roster lives in [`pgme.ts`](../src/coverage/pgme.ts); every linked program resolves to a crawled article.                                                                                                      |
| Area of Focused Competence fellowships        | The AFC page links eight programs. Seven point at HTML program pages; Transfusion Medicine links a PDF only.                                                                                          | Closed for the seven HTML programs, which already resolve to crawled articles. Transfusion Medicine is recorded as attachment-only because the prose lane excludes PDFs.                                                                                                                              |
| Graduate program catalogue                    | `www.grad.ubc.ca` scope matched three exact paths; 10,883 excluded URLs included every graduate degree program page.                                                                                  | Closed: scope covers program, admission, funding, supervision, current-student and awards sections; 1,372 articles collected, including the three paginated directory pages. All 356 programs linked from the directory have an article.                                                              |
| Music program and audition pages              | 39 program URLs excluded because they sit outside `programs`; `/degree-programs/`, `/diplomas`, `/dual-degrees` and root program pages were dropped.                                                  | Closed: added sections and named root pages; 83 articles.                                                                                                                                                                                                                                             |
| Nursing admission and program pages           | Flat site kept 81 of 991 URLs; BSN, MSN and PhD admission pages are root slugs outside the section list.                                                                                              | Closed: named root pages added; 106 articles.                                                                                                                                                                                                                                                         |
| iSchool degree pages                          | `/degree/...` sat outside the section list while `/programs` was admitted.                                                                                                                            | Closed: `degree` section added; 36 articles.                                                                                                                                                                                                                                                          |
| Earth, Ocean and Atmospheric Sciences         | Sitemap served 1,769 `http://default/...` URLs, so 1,768 rows were rejected as another host and one article was collected.                                                                            | Closed: curated source crawls the live site from its homepage; 1,283 articles. Two linked NetCDF/VTK course files are classified as attachments rather than fetch failures.                                                                                                                           |
| Zoology                                       | Sitemap served `http://www.zoology.ubc.ca/...`; 6,172 rows were unavailable and one article was collected. The host now serves `https://zoology.ubc.ca/`.                                             | Closed: canonical host registered and curated source added; 2,185 articles; `www` entry marked retired.                                                                                                                                                                                               |
| Library main site                             | `www.library.ubc.ca` returns an anti-bot page to unauthenticated requests.                                                                                                                            | Deferred: structured `libraries` data and `prose:library` cover branch catalogues and Ask Us answers; the main site's prose requires access the collector does not have.                                                                                                                              |
| Crawl-delayed and blocked hosts               | `HOST_REJECTIONS` records hosts that refuse automated collection or declare crawl delays that make public collection impractical.                                                                     | Deferred by policy: hostname, scope rule and reason are committed, so re-crawls stay deterministic.                                                                                                                                                                                                   |
| UBC Magazine                                  | The alumni magazine at `magazine.alumni.ubc.ca` was linked from the UBC homepage but absent from the A-Z directory and registry.                                                                      | Closed: host registered, `prose:alumni-magazine` crawled 1,534 Vancouver-scoped articles. Okanagan titles and paths are excluded by the source scope.                                                                                                                                                 |
| Graduation and convocation                    | `graduation.ubc.ca` serves eligibility, ceremony and deadline guidance but was absent from the A-Z directory and registry.                                                                            | Closed: host registered, `prose:graduation` crawled 113 articles.                                                                                                                                                                                                                                     |
| Okanagan links from UBC-wide sources          | A magazine crawl followed two links to `news.ok.ubc.ca`; broader UBC-wide sources already mention Okanagan research in passing.                                                                       | Closed at the source boundary: `publicProseScope` rejects Okanagan hosts. The magazine scope also excludes Okanagan-titled or Okanagan-path stories.                                                                                                                                                  |
| Okanagan stories in UBC-wide feeds            | UBC-wide publications such as `news.ubc.ca`, `ubctoday.ubc.ca` and faculty news carry campus-wide stories, including Okanagan research and people.                                                    | Closed: 73 affected sources were recrawled through an ingest scope that rejects Okanagan hosts, paths and titles, and the coverage validator now fails on any non-Vancouver article. 1,007 Okanagan exclusions are recorded in the source inventories; the dataset holds zero non-Vancouver articles. |
| UBC Bookstore                                 | `bookstore.ubc.ca` serves a JavaScript connection-verification page to automated requests; no article text is reachable.                                                                              | Deferred: the public storefront requires browser verification, so it has no prose source.                                                                                                                                                                                                             |
| Live at UBC                                   | `liveatubc.ca` is an official student-housing site outside `ubc.ca` and returns a Cloudflare challenge to automated requests.                                                                         | Deferred: outside the `ubc.ca` host rule and not collectable without browser verification.                                                                                                                                                                                                            |
| UBC Okanagan                                  | `ok.ubc.ca` and `*.ok.ubc.ca` appear in the A-Z directory and cross-link from UBC-wide pages.                                                                                                         | Out of scope: filtered by `HOST_REJECTIONS`, the catalog campus rule, `publicProseScope` host/path/title rejection, and the coverage validator's `nonVancouverArticles` check, which currently reports zero rows.                                                                                     |
| Infrastructure hosts                          | `cdn`, `canvas`, broadcast mail, iTunes U and blogs.                                                                                                                                                  | Not public unit information; no collection.                                                                                                                                                                                                                                                           |
| Authenticated applications and dynamic search | Course registration, Workday tasks and program search tools require a session or JavaScript interaction.                                                                                              | Not collected: the dataset keeps public HTML and structured calendar/course exports.                                                                                                                                                                                                                  |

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
- a prose host belongs to UBC Okanagan or outside `ubc.ca`, or a calendar page is not on the Vancouver calendar;
- any prose article has an Okanagan or non-UBC host, an Okanagan path or title, or an `okanagan` campus value;
- the `exchange` level loses its `go-global` articles or the `continuing` level loses `extended-learning`.

Law and Vantage College publish no calendar program pages; the report maps them to
`law` and `vantage-college` prose. Postdoctoral and continuing studies map to
`postdocs.ubc.ca` and `extended-learning`, with `workplace-learning` and
`professional-learning` backing the professional and continuing levels alongside
`sauder`, `law`, `medicine` and `dentistry`. Diploma, certificate and co-op levels
are backed by `education`, `extended-learning`, and the `coop.ubc.ca`,
`science-coop` and `applied-science-coop` sources. Professional programs are the calendar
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
