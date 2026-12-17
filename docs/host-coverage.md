# Official Vancouver source coverage

Use this map to find the public source for a UBC Vancouver faculty, school,
program or study level. Every host below is registered in
[`src/scrape/host-list.json`](../src/scrape/host-list.json) or a curated source.
Hosts with crawled documents also appear in
[`data/documents/`](../data/documents/) and
[`data/documents-index.json`](../data/documents-index.json).

Discovery starts from the official
[UBC Vancouver A-Z directory](https://www.ubc.ca/our-campuses/vancouver/directories/a-to-z.html).
Host rules and folder layout are in [Host documents](hosts.md).

This catalog is for UBC Vancouver only: Vancouver sources plus UBC-wide sources
shared with Vancouver. Campus-specific sources from other UBC campuses,
including UBC Okanagan, are out of scope.

## Data routes

- `data/documents/<host>/` holds the host's `articles.json`, `_inventory.json`,
  `_coverage.json` and `markdown/` bodies. `_coverage.json` records the declared
  inventory, exclusions, unavailable URLs and discovery notes.
- `structured datasets` hold unit facts for hosts without crawled documents.
- `academic-calendar`, `courses`, `admissions`, `libraries`, `housing`,
  `finances` and `student-support` are structured datasets under `data/`.

Article counts below come from each host's `_coverage.json` as recorded at the
last audit; current counts live in the same file.

## Vancouver faculties, schools and programs

| Unit                                       | Official host                                  | Public data                                                                                                                                      |
| ------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Applied Science                            | `apsc.ubc.ca`                                  | `data/documents/apsc.ubc.ca/` (1,564); `data/documents/coop.apsc.ubc.ca/` (100); `engineering.ubc.ca` has structured data only                   |
| Architecture and Landscape Architecture    | `sala.ubc.ca`                                  | `data/documents/sala.ubc.ca/` (474)                                                                                                              |
| Arts                                       | `www.arts.ubc.ca`                              | `data/documents/www.arts.ubc.ca/` (1,070)                                                                                                        |
| Audiology and Speech Sciences              | `audiospeech.ubc.ca`                           | `data/documents/audiospeech.ubc.ca/` (80)                                                                                                        |
| Biomedical Engineering                     | `bme.ubc.ca`                                   | `data/documents/bme.ubc.ca/` (405)                                                                                                               |
| Business                                   | `www.sauder.ubc.ca`                            | `data/documents/www.sauder.ubc.ca/` (628); `data/documents/mybcom.sauder.ubc.ca/` (560)                                                          |
| Community and Regional Planning            | `planning.ubc.ca`, `scarp.ubc.ca`              | `data/documents/planning.ubc.ca/` (149); `data/documents/scarp.ubc.ca/` (294)                                                                    |
| Data Science                               | `datascience.ubc.ca`                           | `data/documents/datascience.ubc.ca/` (25)                                                                                                        |
| Dentistry                                  | `www.dentistry.ubc.ca`                         | `data/documents/www.dentistry.ubc.ca/` (1,131)                                                                                                   |
| Education                                  | `educ.ubc.ca`                                  | `data/documents/educ.ubc.ca/` (1,696); `data/documents/opl.educ.ubc.ca/` (372) on `opl.educ.ubc.ca`                                              |
| Extended Learning                          | `extendedlearning.ubc.ca`                      | `data/documents/extendedlearning.ubc.ca/` (250); offerings also appear in `academic-calendar`                                                    |
| Forestry and Environmental Stewardship     | `forestry.ubc.ca`                              | `data/documents/forestry.ubc.ca/` (1,543)                                                                                                        |
| Graduate and Postdoctoral Studies          | `www.grad.ubc.ca`                              | `data/documents/www.grad.ubc.ca/` (3); `academic-calendar`                                                                                       |
| Health Leadership and Policy               | `apscpp.ubc.ca`                                | `data/documents/apscpp.ubc.ca/` (7)                                                                                                              |
| Information                                | `ischool.ubc.ca`                               | `data/documents/ischool.ubc.ca/` (34)                                                                                                            |
| Interdisciplinary Studies Graduate Program | `isgp.ubc.ca`                                  | `data/documents/isgp.ubc.ca/` (27)                                                                                                               |
| Journalism, Writing and Media              | `jwam.ubc.ca`                                  | `data/documents/jwam.ubc.ca/` (96)                                                                                                               |
| Kinesiology                                | `kin.educ.ubc.ca`                              | `data/documents/kin.educ.ubc.ca/` (135)                                                                                                          |
| Land and Food Systems                      | `www.landfood.ubc.ca`                          | `data/documents/www.landfood.ubc.ca/` (1,029)                                                                                                    |
| Law                                        | `allard.ubc.ca`                                | `data/documents/allard.ubc.ca/` (248)                                                                                                            |
| Library                                    | `www.library.ubc.ca`, `answers.library.ubc.ca` | `data/documents/answers.library.ubc.ca/` (45); `libraries`; the main site returns an anti-bot block page (see [Blocked source](#blocked-source)) |
| Medicine                                   | `www.med.ubc.ca`                               | `data/documents/www.med.ubc.ca/` (3,304)                                                                                                         |
| Music                                      | `music.ubc.ca`                                 | `data/documents/music.ubc.ca/` (80)                                                                                                              |
| Nursing                                    | `macisaacnursing.ubc.ca`                       | `data/documents/macisaacnursing.ubc.ca/` (81)                                                                                                    |
| Pharmaceutical Sciences                    | `pharmsci.ubc.ca`                              | `data/documents/pharmsci.ubc.ca/` (481)                                                                                                          |
| Population and Public Health               | `spph.ubc.ca`                                  | `data/documents/spph.ubc.ca/` (193)                                                                                                              |
| Public Policy and Global Affairs           | `sppga.ubc.ca`                                 | `data/documents/sppga.ubc.ca/` (1,210)                                                                                                           |
| Social Work                                | `socialwork.ubc.ca`                            | `data/documents/socialwork.ubc.ca/` (390)                                                                                                        |
| Vantage College                            | `vantagecollege.ubc.ca`                        | `data/documents/vantagecollege.ubc.ca/` (94)                                                                                                     |

## Study levels

| Study level                                 | Official sources                                                                           | Public data                                                                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Undergraduate admission and programs        | `you.ubc.ca`, `calendar.ubc.ca`, `undergraduatescholarships.ubc.ca`                        | `admissions`, `academic-calendar`, `courses`                                                                                                                                 |
| Undergraduate student services              | `students.ubc.ca`                                                                          | `data/documents/students.ubc.ca/` (464), `student-support`                                                                                                                   |
| Graduate and postdoctoral                   | `www.grad.ubc.ca`, `isgp.ubc.ca`                                                           | `data/documents/www.grad.ubc.ca/` (3), `data/documents/isgp.ubc.ca/` (27), `academic-calendar`                                                                               |
| Professional and continuing studies         | `extendedlearning.ubc.ca`, `apscpp.ubc.ca`, `wpl.ubc.ca`, `opl.educ.ubc.ca`, faculty hosts | `data/documents/extendedlearning.ubc.ca/`, `data/documents/wpl.ubc.ca/` (283), `data/documents/opl.educ.ubc.ca/` (372), `data/documents/apscpp.ubc.ca/`, `academic-calendar` |
| Co-operative education                      | `coop.ubc.ca`, `coop.apsc.ubc.ca`, `sciencecoop.ubc.ca`                                    | `data/documents/coop.ubc.ca/`, `data/documents/coop.apsc.ubc.ca/` (100), `data/documents/sciencecoop.ubc.ca/`                                                                |
| Writing and dialogue centres                | `writing.library.ubc.ca`, `irshdc.ubc.ca`                                                  | `data/documents/writing.library.ubc.ca/` (46), `data/documents/irshdc.ubc.ca/` (152)                                                                                         |
| Academic calendar, courses and requirements | `calendar.ubc.ca`                                                                          | `academic-calendar`, `courses`, `derived`                                                                                                                                    |
| Enrolment, tuition and awards               | `enrolmentservices.ubc.ca`, `you.ubc.ca`, `undergraduatescholarships.ubc.ca`               | `admissions`, `finances`                                                                                                                                                     |
| Convocation and graduation                  | `graduation.ubc.ca`, `ceremonies.ubc.ca`                                                   | `data/documents/graduation.ubc.ca/` (113)                                                                                                                                    |
| Alumni features and magazine                | `magazine.alumni.ubc.ca`, `www.alumni.ubc.ca`                                              | `data/documents/magazine.alumni.ubc.ca/` (1,534), `data/documents/www.alumni.ubc.ca/` (220)                                                                                  |

## Blocked source

| Host                 | Observed request                       | Refusal                                                                                                                                                                                                  |
| -------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `www.library.ubc.ca` | `https://www.library.ubc.ca/services/` | HTTP 200 anti-bot page with "Your request was blocked because our system detected unusual activity." The request used browser-identical headers. The unit uses `data/documents/answers.library.ubc.ca/`. |

`www.sauder.ubc.ca` returns its public pages to browser-identical request
headers; `data/documents/www.sauder.ubc.ca/` collected the scoped program and student sections.

## Limits

Document coverage covers each declared host inventory and the eligible links
discovered from it. It does not prove that an unlinked page, an authenticated
application or a dynamic search result was captured. Check each source's
`_coverage.json` before treating its article count as exhaustive.

Some units publish program requirements in the structured `academic-calendar`
and `courses` datasets rather than in host documents. Those datasets remain the
authoritative route for calendar and course requirements.
