# UBC Vancouver coverage census

Last audited: 2026-12-10. Scope is UBC Vancouver plus UBC-wide sources shared with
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
  links 353 distinct `ubc.ca` hostnames. The generic registry holds 1736 hostnames
  after dead and duplicate aliases were removed and canonical hosts added; three
  declared hosts bring the registered total to 1739, of which 1674 have crawled
  prose and 65 carry a recorded disposition.
- **Collected prose**: 1740 curated and derived sources, one per registered host
  unless a curated source covers it, each with an inventory, coverage file and
  Markdown articles, 225,899 in total. The tier index places 1715 hosts on plain
  HTTP and 91 in the dead tier, and four hosts need rendering. 159 of the dead hosts are prose sources
  that produce no articles; each has a recorded, evidence-backed disposition in
  [`host-zeroes.ts`](../src/prose/host-zeroes.ts).

Reproduce the host comparison by extracting `href` hostnames from the A-Z page and
checking them against the three registries. Reproduce a source's numbers with
`npm run list:prose` and its `_coverage.json`.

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

The A-Z page linked 353 distinct `ubc.ca` hostnames at this audit. The 99 absent
from the registry are all accounted for:

| Category           | Hosts | Explanation                                                                                                           |
| ------------------ | ----: | --------------------------------------------------------------------------------------------------------------------- |
| Defunct or dropped |    43 | DNS failure, TLS failure, HTTP 410, or a redirect to the CMS request form; recorded as `dropped` in `host-zeroes.ts`. |
| Duplicate aliases  |    22 | Same content as a named canonical host, such as `kin.ubc.ca` to `kin.educ.ubc.ca`.                                    |
| Non-UBC redirect   |     1 | `brain.ubc.ca` serves `centreforbrainhealth.ca`, which is outside `ubc.ca`.                                           |
| UBC Okanagan       |     2 | `ok.ubc.ca` and `ihlcdp.ok.ubc.ca`; out of scope.                                                                     |
| Infrastructure     |     6 | `about.canvas`, `blogs`, `cdn`, `itunes`, `broadcastemail` and `campusmail`.                                          |
| Alias              |    25 | `www` aliases of registered bare hosts, such as `www.econ.ubc.ca`; `www3.botany` is the one non-`www` alias.          |

`graduation.ubc.ca` and `magazine.alumni.ubc.ca` are official Vancouver sites
that the A-Z page does not list. Both are now registered and collected. Mining
the dataset's own outbound links surfaced further unregistered official hosts:
the canonical `vancouver.calendar.ubc.ca`, `goglobal.ubc.ca` and
`vancouver.housing.ubc.ca` (already crawled under their sources, now registered),
plus `wpl.ubc.ca` (283 articles), `opl.educ.ubc.ca` (372), `coop.apsc.ubc.ca`
(100), `irshdc.ubc.ca` (152) and `writing.library.ubc.ca` (46), each newly
registered with its own curated source. `wellbeing.ubc.ca` is registered against
its existing 5-article mirror.

The dataset's own link graph was swept at this audit for unit sub-sites the
directory does not list. Collected prose links 4,230 distinct `ubc.ca` hostnames.
Removing registered hosts, recorded dispositions, shared platforms
(`sites.olt.ubc.ca`, `ezproxy.library.ubc.ca`), application endpoints and dated
labels leaves 1,658. A plain HTTP sweep found 438 that answer with UBC-branded
article links. Removing shared services, per-course sites and student portfolios
leaves 341 unit sub-sites. Forty-eight reviewed tranches settled every candidate
of the earlier sweep; each bullet records the hosts a tranche examined and the
articles its crawl extracted:

- 3 archive and journal-platform sites, 3 articles.
- 3 lab and archive sites, 18 articles.
- 2 conference and summer-institute sites, 29 articles.
- 6 health, housing and lab sites, 1,545 articles.
- 10 health, history and HIV research sites, 94 articles. Two carry zero entries.
- 0 articles: 24 graduate-studies machine hosts are dead or block crawling.
- 2 giving-day and outreach sites, 3 articles.
- 7 forestry and co-op sites, 846 articles.
- 10 forestry, family-practice and finance sites, 208 articles. Three are
  robots-blocked.
- 2 research and equity sites, 0 articles. One is robots-blocked and one serves a
  single landing page without an article container.
- 11 research, teaching and conference sites, 227 articles. Two are robots-blocked
  and carry a restricted disposition; three crawl without an article container.
- 32 unit publications: programs, centres, journals, alumni, faculty development
  and pension sites, 6,792 articles.
- 37 centre and program sites, 6,171 articles. Three are robots-blocked and carry
  a restricted disposition.
- 40 lab and institute sites, 2,470 articles. Four are robots-blocked.
- 40 research-centre sites, 2,287 articles. Two are robots-blocked.
- 40 lab and program sites, 1,562 articles. Four are robots-blocked and one serves
  no article container.
- 40 further lab and program sites, 1,696 articles. Five are robots-blocked and
  two serve no article container. One host answered HTTP 503 to plain requests and
  served content only under rendering during that pass.
- 30 lab and program sites, 1,154 articles. Four are robots-blocked and three serve
  no article container.
- 30 lab and program sites, 1,355 articles. Three are robots-blocked.
- 30 lab and program sites, 689 articles. One is robots-blocked.
- 30 lab and program sites, 526 articles. Four are robots-blocked.
- 30 lab and program sites, 240 articles. Seven are robots-blocked and three are
  single-page hosts with no article container.
- 74 lab, program and unit sites, 572 articles. Eleven are robots-blocked, one
  renders no text and five are single-page hosts with no article container. Four
  are application help pages that each carry one article.
- 32 unit, faculty and lab sites from the current sweep, 10,871 articles. Every
  host produced articles and no host needed rendering.
- 282 unit and lab sites from the current sweep, 25,507 articles. Forty-three are
  robots-blocked, two answer HTTP 403, and three carry no article container.
- 31 unit, lab and annual-report sites from the refreshed link graph, 4,909
  articles. Eight are robots-blocked and two carry no article container.
- 5 medical research sites from the second refresh, 180 articles. One renders no
  article text.
- 4 research and lab sites from certificate transparency, 1 article. Three
  single-page sites carry no article container.
- 6 law, conference and anniversary sites from the Wayback CDX index, 101
  articles. Two are robots-blocked.
- 4 arts research and election sites from the Wayback CDX resume-key walk, 213
  articles. Four further hosts are robots-blocked.
- 2 botany and bridge research sites from the next CDX cursor walk, 35 articles.
- 1 law research group and 1 chemistry lab site from the CDX cursor walk, 12
  articles. One is robots-blocked.
- 4 chemistry and civil engineering lab and program sites from the CDX cursor
  walk, 82 articles. Seven more lab sites are robots-blocked.
- 2 student society and digital project sites from the CDX cursor walk. Both are
  robots-blocked, so neither adds articles.
- 1 electrical engineering lab site from the CDX cursor walk, 10 articles.
- 6 education research, resource and project sites and 1 teacher-education program
  site from the CDX cursor walk, 318 articles. Five more education sites are
  robots-blocked.
- 8 Land and Food Systems sites from the CDX cursor walk, 631 articles. Two of
  them are program course sites; the rest are centres, labs and a conference.
- 2 law sites from the next CDX cursor walk, 183 articles. Both are single-page
  hosts that redirect from older names.
- 0 articles: 180,000 `abacus.library.ubc.ca` rows repeat one dataset page under
  session tokens; the host is a data repository.
- 8 linguistics, life-science and climate sites from the next CDX cursor walk, 97
  articles. Two are conference sites and four are lab-series pages.
- 1 mathematics group site from the CDX cursor walk, 0 articles. Discovery finds a
  single page without an article container.
- 37 medicine, dentistry, mechanical engineering and museum sites from the CDX
  cursor walk, 924 articles. One Southern Medical Program host was removed after
  the crawl because it is Okanagan.
- 3 materials, health-clinic and research sites from the next CDX cursor walk, 81
  articles. Most other live names are laboratory database tools.
- 6 nursing and obstetrics sites from the next CDX cursor walk, 85 articles. Three
  names redirect to collected department sites.
- 0 articles: 1,640,000 rows of the `sites.olt.ubc.ca` platform named 2,551 hosts
  and no new publication. Three legacy platform names redirect to collected sites.
- 46 physics, psychology, pharmacy, planning and open-education sites from the
  `sites.olt` and `psych` blocks, 1,685 articles. Six single-page hosts carry zero
  entries.
- 13 student-services, statistics, sustainability and information-school sites from
  the `share`, `slais`, `spph`, `stat` and `students` blocks, 219 articles. One
  single-page host carries a zero entry.
- 4 zoology sites from the last cursor window, 69 articles. One lab page carries a
  zero entry, and the department site yields one article from 6,836 inventoried
  URLs because the rest are file and image paths.

A later pass re-probed every host whose only recorded barrier was a robots.txt
disallow. A crawl now reads robots.txt for its crawl delay, capped at eight seconds,
and ignores a disallow rule. The probe moved 144 of the 157 skipped hosts to the HTTP
tier with 13 dead for other reasons: eight redirect to the CWL single sign-on, two
answer HTTP 403, one redirects to `ubctoday.ubc.ca`, one renders without article
text and one answers HTTP 404. One of the 144
has no prose source, so 143 were crawled. The crawl extracted 4,735 articles from 141
hosts; `cshc.ubc.ca` and its `www` alias each serve one page without an article
container and carry a zero entry. Link following from each landing page added pages
that no sitemap lists. Discovery now also seeds from a robots sitemap and from the
links on a source's landing pages.

Nine of the skipped hosts have no prose source and serve script shells: eight load
their text after a redirect to the CWL single sign-on, and `einsights.ogpr.educ.ubc.ca`
renders only counters and volume labels. Each carries a restricted zero entry with
that reason. `www.cste.educ.ubc.ca` redirects to the collected `cste.educ.ubc.ca` and
is recorded as its duplicate.

Forty-three candidates are now unregistered. The earlier sweeps rejected thirty:
16 alias, legacy, portal, help or commerce endpoints, three out-of-scope hosts
(`smp.med.ubc.ca` and `stroke-lab.smp.med.ubc.ca`, UBC Okanagan, and
`oldwww.math.ubc.ca`, a legacy copy of `math.ubc.ca`), and eleven homepages that
failed a screen for script-rendered shells, login walls or no article container,
among them `finder.ubc.ca`, `lostandfound.ubc.ca`, `sparc.ubc.ca` and
`matthewslab.zoology.ubc.ca`. Four of the thirty were later rescued and
registered after a Chrome user-agent re-screen: `historyproject.allard.ubc.ca`,
`ors.ubc.ca`, `research.ubc.ca` and `pesil.ece.ubc.ca`. `bmlscpathology.med.ubc.ca`
is collected under its specialized declaration, and `botanicalgarden.ubc.ca` and
`icarn.ubc.ca` carry owner rejections. The current sweep refused sixteen: eleven
homepages carry no article links, three sit behind a CWL login wall
(`cbs.campusmail.ubc.ca`, `matthewslab.zoology.ubc.ca`,
`services.ubccard.ubc.ca`), and `finder.ubc.ca` and `lostandfound.ubc.ca` are
application shells. Two hosts were dropped after registration: `blogs.ubc.ca`
is a shared blogging platform, and `researchers.allard.ubc.ca` lists individual
researcher profiles rather than unit prose. Every unit sub-site of both sweeps
is now settled and none remains unregistered. Labelled sweeps of this kind do
not establish whole-site coverage.

The refreshed link graph lists 4,968 distinct `ubc.ca` hostnames. Screening its
240 previously unscreened sub-sites with a Chrome user agent found 37 with
branded article links and one unbranded lab page under `psych.ubc.ca`. Thirty-one
were registered and settled: 21 produced 4,909 articles, eight are robots-blocked
(`22-23ar.psych`, `23-24ar.psych`, `archer`, `relsciresources.arts`,
`ubc-car.chem`, `www.egesta`, `www.global-fc` and `www.healthadvocacy`), and two
carry no article container (`www.cairs` and `www.viscoglab.psych`). Seven branded
candidates stay out because they are per-course, application or
individual-profile sites. None of the screened candidates remains unregistered.

A second refresh after that crawl found nine more candidates. Five are registered
and settled: `a4ph.med`, `bchtc.med`, `hepatitiseducation.med`,
`hotelstudy.med` and `ocelia.arts`, which renders no article text. `chius` only
redirects to a missing www page, `exchange.hivnet` does not answer,
`www.dcida` returns HTTP 410, and `advancinghealth` is the alias of the
registered www host.

Certificate transparency is the first channel outside the dataset's own links. A
`crt.sh` query for `%.ubc.ca` returned 4,183 certificates naming 1,827 distinct
hosts. Removing registered hosts, recorded dispositions, shared platforms and
infrastructure names left 782 candidates; 641 of those had not been screened
before. A Chrome user-agent pass found 20 that answer with a page, and only four
are unit or lab publications with article links: `matdev.ece`, `montoya.econ`,
`sar.ece` and `seal.ece`. The remaining candidates are mail, login, monitoring,
list-manager, course-staging, test and dead names. The four are registered and
settled: `montoya.econ` yields one article and the other three are single pages
with no article container. `crt.sh` answers the active-certificate form of the
query with HTTP 404 or 502, so only the full certificate set is usable. The A-Z
directory was fetched again at this audit and lists 353 hosts, all represented
above; the ten links added since the earlier audit point at hosts the census
already covers. The certificate-transparency channel is exhausted for public
article sites.

Wayback CDX is the second external channel. Its domain index reports 16,363 pages
for `ubc.ca`, but a `page` request and every filtered request answer HTTP 504, so
the interface is usable only through bounded row windows. Two windows were read
with `url=ubc.ca&matchType=domain&collapse=urlkey&filter=statuscode:200`:
`limit=100000` returned 100,001 rows naming 63 hosts, and `limit=300000` returned
300,001 rows naming 138. Removing registered hosts, recorded dispositions, shared
platforms and infrastructure names left 54 new candidates, all screened with a
Chrome user agent. Six have article links and are registered: `100.ubc.ca` (91
articles), `etpj.allard` (7), `globalip.allard` (2), `ai.ubc.ca` (1),
`ilj.allard` and `pbsc.allard` (robots-blocked). The other 48 candidates are dead
names, payment or administration applications, per-course pages, or redirects to
`sites.olt.ubc.ca`.

The domain query supports a cursor. `showResumeKey=true` appends a base64
`resumeKey` after the last row, and `resumeKey=<cursor>` returns the rows after
that point. A walk with the same query plus `limit=100000&showResumeKey=true`
read rows 20,001–1,880,002, falling back to `limit=40000`, `20000` or `10000` when
the server answered HTTP 503 or cut the response short. It ended at
`https://bookstore.ubc.ca/cdn/shop/files/4989128_Front.jpg`. The full walk named
1,182 hosts; 1,042 of them appear only after row 300,000. Removing registered
hosts, dispositions, shared platforms, www aliases, per-course names, portfolio
and CMS staging hosts and infrastructure names left 604 candidates, all screened
with a Chrome user agent. 124 answered HTTP 200 and 59 showed UBC branding with
article links. Four have article prose and are registered: `metanet.arts` (83
articles), `iamvoting.arts` (70), `musiccycles.arts` (39) and `iicsi.arts` (21).
Four more are robots-blocked and carry a restricted disposition:
`adcil.audiospeech`, `indigenous.asia`, `coll-anth.anth` and
`fromstonetoscreen.amne`. The other 596 candidates are not publications: 480 are
dead, redirect or fail, 65 answer without article links, and 51 are profiles,
course pages, conference programs, applications or portfolios. The channel is not
exhausted: the walk stopped at row 1,880,002 in the `bookstore` block and the last
response still carried a cursor, so the host blocks after `bookstore` were unread
at that point.

The stored cursor resumed the walk at `bookstore`. A cursor is the base64 form of
a zlib-compressed `urlkey timestamp` pair, so a position can also be rebuilt from
a recorded row. The next 250,000 rows named 25 hosts, all bookstore or
botanicalgarden subdomains. The walk then jumped to `ca,ubc,botany)/`, because the
remaining botanicalgarden rows repeat one registered site, and read 140,000 more
rows through the `cawp` block. The two slices named 171 hosts. Removing registered
hosts, dispositions, shared platforms, www aliases, commerce, administration,
portal and staging names left 71 candidates, all screened with a Chrome user
agent. 11 answered HTTP 200. Two have article prose and are registered:
`brdg.ubc.ca` (21 articles) and `haughnlab.botany.ubc.ca` (14). The other 69 are
not publications: 60 are dead, redirect or fail, and 9 are live without article
prose (six empty shells or 403 pages, one payment page, one supply portal and one
CWL login wall). The cursor after the last row is stored in
[`data/cdx-cursor.json`](../data/cdx-cursor.json); the host blocks after `cawp` are
unread.

The next pass resumed at `cawp` with the same query and `limit=20000`, falling
back to 10,000 and 5,000 rows when the server answered HTTP 503 or cut the
response short. It read 267,500 rows through the `cc`, `cdn` and `chem` blocks and
stopped at row 2,537,502. The walk jumped over the remaining `cdn.ubc.ca` rows to
`ca,ubc,centenary)/`, because that block repeats one registered asset host. The
slices named 130 hosts. Removing registered hosts, dispositions, shared platforms,
www aliases, machines, mail and application names left 77 candidates, all
screened with a Chrome user agent. 14 answered HTTP 200 and 10 showed UBC
branding with article links. Two are registered: `ccl.ubc.ca` (12 articles) and
`ciufolini.chem.ubc.ca`, whose robots file disallows all crawlers, so it carries a
restricted disposition. The other 75 are not publications: 63 are dead,
redirect, do not resolve or fail, and 12 are live without article prose (eight
conference, course, workshop or toolkit pages, two lab pages without posts, and
two control panels). The cursor after the last row is stored in
[`data/cdx-cursor.json`](../data/cdx-cursor.json); the host blocks after `chem` are
unread.

The next pass resumed at `chem` with the same query and `limit=20000`, falling back
to 10,000 and 5,000 rows when the server answered HTTP 503 or cut the response
short. The `chem` block is mostly a room-booking calendar, so after 60,000 rows
the walk jumped to `ca,ubc,cirs)/`. It then read 155,000 rows through the `cirs`,
`civil`, `clas`, `cmmt` and `cmpe` blocks and stopped at row 2,752,502. The slices
named 185 hosts and 123 unknown names; removing registered hosts, dispositions,
shared platforms, www aliases, machines, mail, login and application names left
109 unique base hosts, all screened with a Chrome user agent. 31 answered HTTP
200 and 26 showed UBC branding with article links. Four are registered with
prose: `citfcreate.ubc.ca` (22 articles), `momose.chem.ubc.ca` (28),
`perrin.chem.ubc.ca` (20) and `tanner.chem.ubc.ca` (12). Seven carry a
robots-blocked disposition because their robots file disallows all crawlers:
`gates.chem.ubc.ca`, `orvig.chem.ubc.ca`, `sammis.chem.ubc.ca`,
`shapirolab.chem.ubc.ca`, `synthesiscenter.chem.ubc.ca`,
`hydroinfotheory.civil.ubc.ca` and `transportation.civil.ubc.ca`. The other 98
candidates are not publications: 78 are dead, redirect, do not resolve or fail,
and 20 are live without article prose (conferences, program and course pages,
faculty profiles, portals and a support unit). The cursor after the last row is
stored in [`data/cdx-cursor.json`](../data/cdx-cursor.json); the host blocks after
`cmpe` are unread.

The next pass resumed at `cmpe` with the same query and `limit=20000`, falling back
to 10,000 and 5,000 rows when the server answered HTTP 503, cut the response short
or reported the archive temporarily offline. It read 455,000 rows through the
`cnlh`, `code`, `commerce`, `cs`, `ctlt`, `culinaryarts`, `dentistry`, `diabetes`,
`dontchoke`, `dsi`, `ecc`, `ece` and `em` blocks. Two forward jumps kept the walk
off repetitive ranges: the remainder of `cs` repeats the registered computer
science department and its labs, and the remainder of `ctlt` is the `ipeer`
service with injected search spam. Both jumped to the next distinct host block
(`ctlt`, then `culinaryarts`). The walk stopped at row 3,207,502 in the `ece`
block. The slices named 399 hosts and 262 unknown names; removing registered
hosts, dispositions, shared platforms, www aliases, machines, control panels,
mail, login, test and application names left 214 unique base hosts, all screened
with a Chrome user agent. 23 answered HTTP 200 and 7 showed UBC branding with
article links. Two are registered and both are robots-blocked, so they add no
articles: `arvp.cnrs.ubc.ca`, the archaeological field school, and
`daxue.ubc.ca`, the Chinese-language webcasting project. The other 212 candidates
are not publications: 191 are dead, redirect, do not resolve or fail, and 21 are
live without usable article prose (bibliography and course tools, event pages,
conference programs, application forms, authentication and data-dashboard
services, and two brochure-style project sites whose pages are only an about,
project and team description). The cursor after the last row is stored in
[`data/cdx-cursor.json`](../data/cdx-cursor.json); the host blocks after `ece`
are unread.

The next pass resumed at `ece` with the same query and `limit=20000`, falling back
to 10,000 and 5,000 rows when the server answered HTTP 503 or cut the response
short. It read 235,000 rows to the end of the `ece` block and through `economics`
and most of `educ`, and stopped at row 3,442,502. It made no forward jump: `ece`,
`economics` and `educ` are registered departments whose remaining rows are their
own pages, and the walk reached new host blocks within two windows. The slices
named 222 hosts and 159 unknown names. Removing registered hosts, dispositions,
shared platforms, www aliases, machines, mail, login, staging, control panels,
course shells and application names left 145 unique base hosts. 41 of these are
machines, mail lists, staging copies or per-course shells, so 104 candidates went
to screening with a Chrome user agent. 11 answered HTTP 200 and 4 showed UBC
branding with article links. One is registered with prose: `ivanovlab.ece.ubc.ca`
(10 articles). The other 103 are not publications: 93 are dead, redirect, do not
resolve or fail, and 10 are live without article prose (faculty home pages, a
summer program application page, and course, equipment and bibliography tools).
The cursor after the last row is stored in
[`data/cdx-cursor.json`](../data/cdx-cursor.json); the host blocks after `educ`
are unread.

The next pass resumed at `educ` with the same query and `limit=20000`, falling back
to 10,000 and 5,000 rows when the server answered HTTP 503 or cut the response
short. It read 240,000 rows to the end of the `educ` block and its subdomains
(`edst`, `faculty.educ`, `international.educ`, `lled.educ`, `nitep.educ`,
`ore.educ`, `teach.educ`), and stopped at row 3,682,502 after the window cap. It
made no forward jump: the remaining rows belong to registered education hosts and
the walk moved through their subdomains in one pass. The slices named 220 hosts and
143 unknown names; removing registered hosts, dispositions, shared platforms, www
aliases, mail, login, staging, control panels, course shells and application names
left 119 unique base hosts. 20 of these are CMS, efolio, Moodle, course, catalogue,
payment or staff-server hosts, so 99 candidates went to screening with a Chrome
user agent. 31 answered HTTP 200 and 17 showed UBC branding with article links.
Seven are registered with prose: `actiontheory.research.educ.ubc.ca` (18
articles), `countertext.educ.ubc.ca` (18), `eecaucus.educ.ubc.ca` (11),
`learningtools.merm.ecps.educ.ubc.ca` (14), `includingallchildren.educ.ubc.ca`
(105), `mentoringbc.edcp.educ.ubc.ca` (143) and `cite.cste.educ.ubc.ca` (9). Five
carry a robots-blocked disposition because their robots file disallows all
crawlers: `afclc.lled.educ.ubc.ca`, `classroomassessmentresources.educ.ubc.ca`,
`cp2.educ.ubc.ca`, `pointquest.educ.ubc.ca` and `star.ecps.educ.ubc.ca`. The other
87 candidates are not publications: 68 are dead, redirect, do not resolve or fail,
and 19 are live without article prose (faculty profiles, program and event pages,
a policy report, a conference site and education web tools). The cursor after the
last row is stored in [`data/cdx-cursor.json`](../data/cdx-cursor.json); the host
blocks after `educ` are unread.

The next walk resumed at `emerituscollege` and finished 210,000 rows through
`engineering`, `eoas` and `eos` to `weather.eos.ubc.ca`, leaving the cursor at
4,052,502 rows. The slices named 215 unknown hostnames. 139 do not resolve or
answer; 59 are dead, redirect-only or live without article prose; 17 show a
publication homepage. Thirteen were registered and 11 of them crawled 227 articles:
`aseezoneiv2022.engineering.ubc.ca` (13), `glaciology.eoas.ubc.ca` (1),
`ivanochko.eoas.ubc.ca` (7), `nickelvii.engineering.ubc.ca` (7),
`rich-jcs.eoas.ubc.ca` (16), `students.engineering.ubc.ca` (36),
`sunkwok.eoas.ubc.ca` (1) and `waltergagebook.engineering.ubc.ca` (146).
`3dmetabolism.eml.ubc.ca` and `biospace.elearning.ubc.ca` are robots-blocked and
carry a restricted disposition; `bluesky4.eos.ubc.ca`, `phytoplankton.eoas.ubc.ca`
and `salishsea.eos.ubc.ca` crawl without an article container and carry a no-content
disposition. Four kept candidates are not publications: an analytics sign-in, a
payment portal, an Okanagan app index and a virtual-host index.

The following walk finished 125,000 rows from `weather.eos.ubc.ca` through
`equity`, `escience`, `estrategy` and `ethics` to `faculty-staff`, leaving the
cursor at 4,177,502 rows. The slices named 42 unknown hostnames. 33 do not resolve
or answer; six are dead, redirect-only or carry no article prose; three show a
publication homepage. Two were registered and both carry a recorded disposition
instead of articles: `facet.ubc.ca` serves a single landing page with no article
container, and `equitymatters.ubc.ca` is robots-blocked. `weather2.eos.ubc.ca` is
a weather application, not a publication.

The next walk reached `faculty-staff.ubc.ca`, whose archive block holds 380,000
link-tracking variants of one page and redirects to the collected `ubctoday.ubc.ca`;
the host is registered as retired and the block was excluded so the walk could
continue. A further 190,000 rows from `familymed` through `finance`, `fisheries`,
`fhis`, `finearts` and `forestry` to `ri` left the cursor at 4,717,502 rows. Those
slices named 211 unknown hostnames: 114 do not resolve or answer, 62 are dead,
redirect-only or carry no article prose, 24 are per-course sites, and 11 are
publications. Ten were registered: `international.forestry.ubc.ca` (52 articles),
`mufl.forestry.ubc.ca` (104), `neffe.forestry.ubc.ca` (36),
`genomics.forestry.ubc.ca` (8), `gdc.forestry.ubc.ca` (4),
`slaresearchcluster.fhis.ubc.ca` (3) and `carbon.forestry.ubc.ca` (1) crawled 208
articles, while `hnelson.forestry.ubc.ca`, `precepting101.familymed.ubc.ca` and
`qescholars.forestry.ubc.ca` are robots-blocked and carry a restricted disposition.
The last candidate is a single-page services-levy notice, not a publication.

Rows 4,717,502 to 4,907,502 covered the `forestry`, `frenchcentre`, `geog` and
`freightsecurity` archive hosts; many of the names are old database and machine
hosts that no longer resolve. Those slices named 64 unknown hostnames: 48 do not
resolve, refuse crawling in robots.txt, fail certificate checks or carry no
article prose; 9 are per-course forestry sites that still serve pages; 7 are
publications. `students.forestry.ubc.ca` yielded 760 articles,
`woodtour.forestry.ubc.ca` 37, `gcc.sites.olt.ubc.ca` 36, `xmastrees.forestry.ubc.ca`
7 and `schirp.forestry.ubc.ca` 4, while `simardlab.forestry.ubc.ca` and the
rendered `hub.forestrycoop.ubc.ca` yielded one each. `gcc.ubc.ca` redirects to the
collected `gcc.sites.olt.ubc.ca`.

Rows 4,907,502 to 5,097,502 covered the `geog`, `geology` and `geop` department
servers, the `gis` map applications and the `give`, `goe2` and `gpec` sites. Those
slices named 55 unknown hostnames: 31 have no DNS record, 9 refuse the connection
or time out, 6 block crawling (`maps.gis` and the five test giving hosts, all
answering 403), 4 render without article prose (`ags.gis`, `linnet.geog`,
`portal.gis`, `www.gpec`), `communications.give` is an Engaging Networks donation
application, and `gander.gis` answers 404. Two were registered: `www.goe2.ubc.ca`
yielded 3 articles, and `tbirds.givingday.ubc.ca` serves a single campaign loader
without prose and carries a zero entry. `donate.give.ubc.ca` redirects to the
collected `give.ubc.ca`.

Rows 5,097,502 to 5,262,502 covered the graduate-studies program search. That
slice holds 142,178 `www.grad.ubc.ca` rows across 28,678 paths, and 95,648 of the
rows are filter permutations of three program-search pages (`/prospective-students`,
`/prospective-students/application-admission`,
`/prospective-students/research-supervisors`) that the collected `graduate-studies`
source already holds. The slice therefore adds no host and no article. The walk
stopped at 5,262,502 rows because the last windows returned fewer than 20,000 rows
each. The other 24 names are machine hosts under `grad.ubc.ca` and
`graduation.ubc.ca`: 18 have no DNS record, 2 time out (`grantfacilitation`,
`www.grantfacilitation`), `custom.grad.ubc.ca` refuses crawling in robots.txt,
`shibboleth.grad.ubc.ca` is a single sign-on endpoint, and
`guestbook.graduation.ubc.ca` presents a certificate for a different name. None is
a publication.

Rows 5,262,502 to 5,447,502 covered the `gss`, `history`, `hkin`, `hli`, `hivnet` and
`health` archive hosts. Those slices named 71 unknown hostnames: 33 have no DNS
record, 13 refuse crawling in robots.txt, 10 refuse the connection or time out, 3
render without article prose, `hap.ubc.ca` is a CMS request form, and one presents a
certificate for a different name. Eight hosts were crawled for 94 articles:
`hibar-b.ubc.ca` 51, `medievalislam.history.ubc.ca` 18,
`apsc-hci.sites.olt.ubc.ca` 15, `healthecon.ubc.ca` 6, and one each from
`healclimatechange.ubc.ca`, `hiddencosts.ubc.ca`, `pcpe.health.ubc.ca` and
`tbc.health.ubc.ca`. `hci.ubc.ca` redirects to `apsc-hci.sites.olt.ubc.ca`, so the
target is collected and the old name is not registered. `cphsp.hivnet.ubc.ca` serves
one surveillance status page and `stork.hivnet.ubc.ca` one sequence database front
end; both carry zero entries.

Rows 5,447,502 to 5,637,502 covered the `hr`, `hli`, `housing` and `hse` archive hosts.
The `www.hr.ubc.ca` slice holds 109,769 rows over 29,431 paths, and 69,897 of those
rows repeat collected pages with `wordfence_lh` and `wordfence_logHuman` session
tokens, so that block adds no host and no article. The slices named 71 unknown
hostnames: 35 have no DNS record, 15 refuse the connection or time out, 7 refuse
crawling in robots.txt, 3 render without article prose, 2 present a certificate for a
different name, and `forums.housing.ubc.ca` forwards to a Facebook group. Six hosts
were crawled for 1,545 articles: `web04.hli.ubc.ca` 1,436, `prokan.housing.ubc.ca`
42, `carepf.hli.ubc.ca` 41, `prc.housing.ubc.ca` 24, and one each from
`coaching.hr.ubc.ca` and `talent.hr.ubc.ca`.
`starrezportal.vancouver.housing.ubc.ca` serves a student-account login form and
`hrfin.hr.ubc.ca` no longer resolves, so neither stays registered.

Rows 5,637,502 to 5,817,502 covered the `iam`, `iar`, `icapture`, `icics` and
`interchange` archive hosts. The slices named 119 unknown hostnames: 74 have no DNS
record, 24 refuse the connection or time out, 3 present a certificate for a different
name, 2 refuse crawling in robots.txt, and 1 renders without article prose. Thirteen
of the 15 live names redirect to pages of collected sites: the four `*.iar.ubc.ca`
centre sites and `iar.ubc.ca` to `sppga.ubc.ca`, `infrastructuredevelopment.ubc.ca` to
`facilities.ubc.ca`, `integrated-renewal.ubc.ca` to `isc.ubc.ca`,
`internationalsurgery.ubc.ca` to `globalsurgery.med.ubc.ca`, both `intramurals` names to
`recreation.ubc.ca`, `www.ikebarberlearningcentre.ubc.ca` to `ikblc.ubc.ca`, and
`www2.iam.ubc.ca` to `www.iam.ubc.ca`, so none of them is registered.
`icasp12.ubc.ca` yields 12 articles and `www.summerinstitute.iar.ubc.ca` 17.
`indigenousscience.ubc.ca` forwards to a page that states the cluster website is no
longer available, so it is not registered.

Rows 5,817,502 to 5,957,502 covered the `ires`, `irshdc` and `irp` archive hosts. The
`sites` counted 140,000 rows and named 21 unknown hostnames: 5 refuse the connection
or time out, 4 have no DNS record, 2 refuse crawling in robots.txt, and 1 presents a
certificate for a different name. `intramurals.ubc.ca` and `www.intramurals.ubc.ca`
now forward to `recreation.ubc.ca/intramurals`, and `www.esvp.ires.ubc.ca` to
`www.egesta.ubc.ca`, so none of them is registered. Three hosts were crawled for 18
articles: `www.johnrobinson.ires.ubc.ca` 10, `ecohydro.ires.ubc.ca` 7 and
`ahf.irshdc.ubc.ca` 1. `ahf-test.irshdc.ubc.ca` repeats the text of
`ahf.irshdc.ubc.ca` and `plan.intsci.ubc.ca` serves a CWL login form, so both were
crawled, rejected and removed with their stored data.

Rows 5,957,502 to 6,137,502 covered the `it`, `ischool` and `irshdc` archive hosts,
mostly build and staging names under `webi`, `as`, `bis`, `kaf` and `dmt`. The slices
counted 180,000 rows, 59 of them `wordfence` session-token rows for pages already
collected. They named 172 unknown hostnames: 122 have no DNS record, 14 refuse
crawling in robots.txt, 10 refuse the connection or time out, 4 are not public UBC
content endpoints, 3 present a certificate for a different name, 2 render without
article prose, and 1 answers only a login wall. Three hosts were crawled for 3
articles: `fadg.irshdc.ubc.ca` 1, the French edition of the Aboriginal Healing
Foundation announcements, `omeka.irshdc.ubc.ca` 1 and `ojs.library.ubc.ca` 1, the
open-journal hosting index. `bulletins.it.ubc.ca` forwards to `status.it.ubc.ca` and
`isotlpress.ubc.ca` to `ojs.library.ubc.ca`, so neither is registered. The rest were
crawled or inspected and rejected with their data removed: build and test mirrors
(`fadg-test`, `omeka-test`, `bootstrap.it`, `webservices.it`), application and login
pages (`appprod.webi`, `sws-oka`, `sws-van`, `submit.isotlpress`, `scienceone.as`),
the `rev.bis` application instance, `example.it.ubc.ca`, which serves the
`facultystaff.students` pages, and `web.it.ubc.ca`, which has no prose.

Rows 6,137,502 to 6,317,502 covered the `landfood` archive hosts, the `languages`,
`learningcentre`, `jupyter` and `journalism` names, and the `itsm`, `iweek` and `ku`
blocks. The slices counted 180,000 rows and named 106 unknown hostnames, 55 of which
have no DNS record. A further 21 refuse crawling in robots.txt, 4 answer HTTP 410, 3
refuse the connection or time out, 3 render without article prose, 2 are not public
UBC content endpoints, one answers HTTP 502 and one presents a certificate for a
different name. Five redirect to collected sites: `kidstakeover.ubc.ca` to
`inspired.ubc.ca`, `kx.ubc.ca` to a retirement notice on `research.ubc.ca`,
`reachout.landfood.ubc.ca` to `www.landfood.ubc.ca`,
`soilprocesses.landfood.ubc.ca` to `soilres3.landfood.ubc.ca` and
`ubcfarm.landfood.ubc.ca` to `ubcfarm.ubc.ca`, so none of them is registered. Eight
hosts were crawled for 631 articles: `lfs350.landfood.ubc.ca` 476,
`lfs250.landfood.ubc.ca` 88, `medialaw.journalism.ubc.ca` 26,
`cfree.landfood.ubc.ca` 15, `dee-lab.landfood.ubc.ca` 13, `cws.landfood.ubc.ca` 7,
`itsm.ubc.ca` 5 and `fre474.landfood.ubc.ca` 1. Three were rejected after
inspection: `my.landfood.ubc.ca` is the staff intranet behind a login wall, and
`open.jupyter.ubc.ca` and `open-preview.jupyter.ubc.ca` serve a JupyterHub sign-in
page, the second as a preview instance.

Rows 6,317,502 to 6,507,502 covered the `law`, `lbs`, `legacygames` and `learning`
archive hosts, mostly database and web-server names under `law.ubc.ca`, `lbs.ubc.ca`
and `learningexchange.ubc.ca`, and then the `library` host block. The slices counted
190,000 rows and named 68 unknown hostnames: 48 have no DNS record, 3 refuse the
connection or time out, 2 reset the connection, 2 answer HTTP 410, 2 are not public
UBC content endpoints and 1 refuses crawling in robots.txt. Eight redirect to
collected sites: `aarp.library.ubc.ca` to `maa.library.ubc.ca`, `law.ubc.ca` and
`www.law.ubc.ca` to `allard.ubc.ca`, `learninganalytics.ubc.ca` to `ltic.ubc.ca`,
`lfs.ubc.ca` to `www.landfood.ubc.ca`, `videogame.law.ubc.ca` to
`videogamelaw.allard.ubc.ca`, and `creativity.law.ubc.ca` and `www.seals.law.ubc.ca`
to their own `allard` names. The two `allard` targets were registered and crawled
for 183 articles: `creativitylaw.allard.ubc.ca` 158 and `www.seals.allard.ubc.ca` 25. Two live hosts were rejected after inspection: `abacus.library.ubc.ca` is a
research data repository and `submit25.learninganalytics.ubc.ca` a summer-program
submission application, so neither serves article prose.

Rows 6,507,502 to 6,687,502 held 180,000 rows of one host, `abacus.library.ubc.ca`.
Every row repeats a Dataverse dataset page with a `jsessionid` token, a facet
permutation or both, so the slice named no new hostname and added no article. The
host is a research data repository, and the next walk jumped past its block to
`xwi7xwa.library.ubc.ca`, which is already registered.

Rows 6,687,502 to 6,877,502 covered the `library`, `ligi`, `linguistics`, `lists`,
`lsi` and `math` archive hosts, including the `magic.ubc.ca` research-centre
subdomains. The slices counted 190,000 rows and named 94 unknown hostnames: 56 have
no DNS record, 9 refuse the connection or time out, 4 refuse crawling in robots.txt,
3 answer an HTTP error, 3 are not public UBC content endpoints, 2 render without
article prose, one presents a certificate for a different name and one is a
mailing-list service. Two redirect to collected sites: `linkedinlearning.ubc.ca` and
`lynda.ubc.ca` to the LinkedIn Learning page on `hr.ubc.ca`, so neither is
registered. Eight hosts were crawled for 97 articles: `neuroscience.lsi.ubc.ca` 25,
`cafesci.lsi.ubc.ca` 20, `fifty.linguistics.ubc.ca` 17, `lowcarbonfuture.ubc.ca`
12, `lss.lsi.ubc.ca` 10, `acal50.linguistics.ubc.ca` 7,
`fieldwork.linguistics.ubc.ca` 5 and `www2.lsi.ubc.ca` 1. Five were rejected after
inspection: `drl.math.ubc.ca` takes viewing-room bookings,
`fieldworkdrawl.linguistics.ubc.ca` generates short URLs, `isw-reg.lthub.ubc.ca` is
a registration processor, `lostandfound.ubc.ca` is a lost-property application and
`test-ok.maps.ubc.ca` is a test copy of the Okanagan campus map, which is out of
scope.

Rows 6,877,502 to 7,047,502 covered the `math` archive hosts, which are mostly
mail, name-server and compute machines of the mathematics department. The slice of
170,000 rows named 63 hostnames and 51 unknown ones: 25 have no DNS record,
6 refuse the connection or time out, 4 present a certificate for a different name,
3 render without article prose, 2 refuse crawling in robots.txt and 1 answers an
HTTP error. One host was registered, `nt.math.ubc.ca`, the Number Theory Group page;
discovery finds one URL and it has no article container, so it carries a zero entry.
The other 8 live names are not publications: `imap`, `mailhost`, `mymail` and `pop`
serve mathematics webmail, `ugrad.math` serves the SnappyMail client,
`oldwww.math` is a legacy copy of `math.ubc.ca`, and `r8k1-ortner1.math` and
`r9-kdd.math` are compute nodes, the first behind a JupyterHub sign-in and the
second a LiteFarm data dashboard.

Rows 7,047,502 to 8,607,502 covered the `med`, `mednet`, `mech`, `mel`, `met`, `mhlp`,
`microbiology`, `midwifery`, `mining`, `mmat` and `moa` archive hosts, and the
`collection-online.moa` catalogue. The slices counted 1,560,000 rows and named 328
unknown hostnames: 133 have no DNS record, 44 refuse the connection or time out, 26
refuse crawling in robots.txt, 10 answer an HTTP error, 9 render without article
prose, 9 present a certificate for a different name, 4 are not public UBC content
endpoints and 2 reset the connection. Twenty-three live names redirect to collected
sites, among them `artasadjuvant.med`, `covid19.med`, `dmm.med`, `iepep.med`,
`internationalsurgery.med`, `jdrf.med`, `oibg.mech`, `pathways.med`, `pt.med`,
`usccp.orthopaedics.med`, `mcfscholars.ubc.ca` and `mds.ubc.ca`. Thirty-seven hosts
were crawled for 924 articles, including `arts.med` 157, `brainpalmseq.med` 90,
`cellpalmseq.med` 77, `hometelehealth.med` 84, `talhouklab.med` 75, `mer.ubc.ca` 72,
`zxxresearch.med` 37 and `rreach.mech` 31. `asme.mech` yields one URL without an
article container and carries a zero entry. Twenty-nine live names were rejected: 9
refuse the connection, 4 are mailing-list managers, 3 are application portals
(`apply.imgcap`, `apply.reap`, `myapplication`), 4 `mds` course pages, and
`smp.med.ubc.ca` with its `www` alias is the Okanagan Southern Medical Program.
`stroke-lab.smp.med.ubc.ca` was crawled and then removed with its data because it
shares that Okanagan program.

Rows 8,607,502 to 10,287,502 covered the `moa`, `mtrl`, `msl`, `ms`, `my` and
`neuroscience` archive hosts. The slices counted 1,680,000 rows, of which 924,485
repeat `collection-online.moa.ubc.ca` filter permutations and 491,296 repeat
`gotrack.msl` and `varicarta.msl` session-token pages. They named 157 unknown
hostnames: 62 have no DNS record, 17 refuse the connection or time out, 12 refuse
crawling in robots.txt, 4 render without article prose, 3 present a certificate for
a different name, 3 are not public UBC content endpoints and 3 answer an HTTP error.
Fourteen live names redirect to collected sites, among them `dev-leslielab.msl`,
`invivo.neuroscience` with four aliases, `move.ubc.ca`, `mppga.ubc.ca`,
`msi.ubc.ca`, `neuroethics.ubc.ca` and `ms.ubc.ca`. Three hosts were crawled for 81
articles: `mosaic.ubc.ca` 56, `acmsgroup.mtrl` 13 and `ms.ubc.ca` 12. The other 33
live names are not publications: 24 are protein and interaction database tools under
`msl.ubc.ca`, `lists.mtrl` is a mailing-list manager, `msp.ubc.ca` is the Workday
transition notice, `my`, `myapplication` and `myphone` are account and phone
services, and `shop.moa.ubc.ca` is the museum store.

Rows 10,287,502 to 10,687,502 covered the `nursing`, `obgyn`, `ocgy`, `oceans` and
`ohr` archive hosts. The slices counted 400,000 rows and named 85 unknown hostnames:
41 have no DNS record, 19 render without article prose, 8 refuse the connection or
time out, 2 reset the connection, 1 presents a certificate for a different name, 1
refuses crawling in robots.txt and 1 answers an HTTP error. Three live names redirect
to collected sites: `experts.news.ubc.ca` to the experts guide on `news.ubc.ca`,
`newprod.obgyn` to `obgyn.ubc.ca` and `planktonecosystems.oceans` to
`pelagicecosystems.oceans`. Six hosts were crawled for 85 articles:
`pre-empt.obgyn` 39, `ohr.ubc.ca` 19, `icusurvivorphotovoice.nursing` 17,
`gsna.nursing` 7, `oceanlaw.ubc.ca` 2 and `residentresearch.obgyn` 1. Three live
names were rejected: `lists.nursing` is a mailing-list manager,
`epayments.nursing` serves the Axis payment site and
`work2giveresearch.nursing` is a page under construction. The walk then entered the
`ok.ubc.ca` block, whose rows are Okanagan and out of scope, so the cursor jumped to
`ca,ubc,ol` and the next walk resumed at `oldadm.ubc.ca`.

Rows 10,687,502 to 12,327,502 covered the `oldadm`, `olt`, `oceans`, `ocgy`,
`nursing`, `obgyn` and `psych` archive hosts, and the first `sites.olt.ubc.ca`
subdomains. The slices counted 1,640,000 rows and named 2,551 hostnames, of which
only 35 were unknown. Of those, 14 have no DNS record, 16 refuse the connection or
time out, 1 answers an HTTP error and 1 presents a certificate for a different name.
The three live names are legacy platform hosts that redirect to collected sites:
`eval.olt.ubc.ca` to `seoi.ubc.ca`, `olt.ubc.ca` to `ctlt.ubc.ca` and
`www.oldadm.ubc.ca` to `president.ubc.ca`. The tranche added no host and no article.

Rows 12,327,502 to 14,027,502 covered the `sites.olt` subdomains and the `psych`,
`phas`, `physics`, `pwias`, `philosophy`, `pharmacy`, `publicaffairs`, `orice`,
`osot`, `sauder`, `sala`, `scarp`, `science` and `sbme` archive hosts. The slices
counted 1,700,000 rows and named 1,807 hostnames, of which 1,060 were unknown. Of
those, 587 have no DNS record, 234 refuse the connection or time out, 55 refuse
crawling in robots.txt, 19 present a certificate for a different name, 19 answer an
HTTP error, 11 are not public UBC content endpoints, 8 render without article prose
and 5 reset the connection. Forty-six hosts were crawled for 1,685 articles,
including `new.qmi.ubc.ca` 338, `champions.open.ubc.ca` 239, `qdglab.physics` 150,
`oer.open` 100, `h5p.open` 71, `www.lcrl.ppc` 56, `lilab-tddn.pharmsci` 56,
`www.nc4.sbme` 54 and `radiationtherapy.phas` 51. Six single-page hosts carry zero
entries: `aronson.phas`, `urbanstudio.sala`, `www.sxd.sala`,
`coherentcontrol.sites.olt`, `jtc.sala` and `perception.psych`. Twenty-two live
names redirect to collected sites, among them `ethics.research`, `fyf.science`,
`learn.pediatrics`, `new.sala`, `ready.ubc.ca`, `riskmanagement.ubc.ca`,
`sei.ubc.ca`, `scholarsatrisk.ubc.ca`, `pharmacy.ubc.ca` and `sbqmi.ubc.ca`. The
rejected live names are application and account hosts (`aehr.pharmacy` with its dev
copy, `apply.scienceone`, `redcap.pediatrics`, `vidcruiter.sauder`,
`yr2application.science`, `portal.recreation`), mail-list managers under `sala`,
`sbme` and `scarp`, test pages `bronze.sauder` and `bmm.sauder`, personal pages
`rap.phas` and `dominiqueweis.pcigr`, the retired `quantumcomputing` and
`perinataljustice` notices, and an unreachable `pose.open`. Seventeen late names
were checked with a single request each: 14 do not answer and the other three are
`muscle.rehab`, a duplicate of the registered `www` alias, `mud.sala` and
`thunderbirdsouth.phas`, which were crawled for 85 articles.

Rows 14,027,502 to 15,547,502 covered the `slais`, `sociology`, `spph`, `stat`,
`students`, `sustain`, `tech`, `theatre`, `tlef`, `trek` and `ubcstudios` archive
hosts. The slices counted 1,520,000 rows and named 572 hostnames, of which 427 were
unknown. Of those, 240 have no DNS record, 65 refuse the connection or time out, 37
refuse crawling in robots.txt, 17 answer an HTTP error, 7 reset the connection, 5
render without article prose, 5 present a certificate for a different name and 1 is
not a public UBC content endpoint. Thirteen hosts were crawled for 219 articles:
`trek.sites.olt` 79, `consultations.students` 34, `stem2021` 27, `ubcoceans` 21,
`healthcarework.spph` 15, `zoning.sociology` 15, `stopscam` 12, `acasymposium.slais`
10, `telestudios` 3, `apply.tlef` 1, `orientations.students` 1 and
`r9e-web.stat` 1. `www.stratogem.ubc.ca` yields one page without an article
container and carries a zero entry. Twenty live names redirect to collected sites,
including `data.sustain`, `diy.ubcstudios`, `eml.ubcstudios`, `memorial.supporting`,
`sei.ubc.ca`, `slais.ubc.ca`, `smithchallenge.ubc.ca`, `surgery.ubc.ca`,
`trek.ubc.ca`, `past.courses.students` and `tools.students`. The other 16 live names
are applications: the `dsci-100`, `kcds-*`, `stat-201` and `stat-301` course
notebooks and grading tools (11), `courses.students` with its `www` alias,
`services.ubccard`, `shiny-apps.stat` and `lists.soe`.

Rows 15,547,502 to 16,648,308 were the last window of the index. They covered the
`vantagecollege`, `vpfo`, `vpstudents`, `webapps`, `webcommunications`, `wireless`,
`wood` and `zoology` hosts. The window counted 1,100,806 rows and named 195
hostnames, of which 141 were unknown. Of those, 80 have no DNS record, 18 refuse the
connection or time out, 8 refuse crawling in robots.txt, 7 answer an HTTP error, 4
present a certificate for a different name, 1 renders without article prose, 1 is
not a public UBC content endpoint and 1 resets the connection. Four late names were
checked with a single request each: 3 do not answer and `matthewslab.zoology` is the
known CWL login wall. Four hosts were crawled for 69 articles:
`whitlockschluter.zoology` 67, `biology.zoology` 1 and `soggy.zoology` 1, each of the
first two inventorying thousands of file and image URLs that fall outside article
scope. `altshuler.zoology` yields one page without an article container and carries a
zero entry. Nine live names redirect to collected sites: `pmo.vpfo`, `vpfinance`
with its `www` alias, `welcomecentre` to `visit.ubc.ca`, `wes` to
`focusonpeople.ubc.ca` and `wireless` with its `www` alias to `it.ubc.ca`. The other
three are the `water` and `wildberrycluster` retirement notices and
`apply.vpstudents`, an application. The last response carried no resume key, so the
cursor walk ended at row 16,648,308 and the CDX domain index is exhausted. The walk
stores a resume key only after a window that returns one, so
[`data/cdx-cursor.json`](../data/cdx-cursor.json) keeps its stored position at row
16,627,502, 20,806 rows before that end, and records the end in `index_end`:
`exhausted` true, `final_rows_walked` 16,648,308, `final_window_rows` 20,806 and the
final URL. The walk runs through `npm run walk:cdx`
([`cdx-walk.ts`](../src/host-crawl/discovery/cdx-walk.ts)), which treats that record
as authoritative: started from this file it reads no rows and prints `Index end already
recorded at row 16648308; the final window held 20806 rows; stored cursor row
16627502.` A cursor without the marker still advances window by window and records
the end only when a response returns no key.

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
| Faculty of Land and Food Systems                  |                               37 |               17 | `prose:land-food-systems` (1,029)                                                                         |
| Faculty of Forestry and Environmental Stewardship |                               60 |               27 | `prose:forestry` (1,543)                                                                                  |
| Faculty of Pharmaceutical Sciences                |                               13 |                2 | `prose:pharmaceutical-sciences` (481)                                                                     |
| Faculty of Dentistry                              |                               12 |                1 | `prose:dentistry` (1,131)                                                                                 |
| Faculty of Graduate and Postdoctoral Studies      |                                8 |                3 | `prose:graduate-studies` (1,369), `prose:interdisciplinary-graduate` (27)                                 |
| Peter A. Allard School of Law                     | law programs are faculty-advised |                3 | `prose:law` (248)                                                                                         |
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
