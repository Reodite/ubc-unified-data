# Official Vancouver source coverage

Use this map to find the public source for a UBC Vancouver faculty, school,
program or study level. Every host below is registered in
[`generic-hosts.json`](../src/host-scrapers/declarations/generic-hosts.json) with
a reviewed policy in [`routing/`](../src/host-scrapers/routing/). Hosts with
collected host documents also appear in
[`official-hosts.json`](../data/official-hosts.json).

Discovery starts from the official
[UBC Vancouver A-Z directory](https://www.ubc.ca/our-campuses/vancouver/directories/a-to-z.html).
Admission rules are in [Host collection](hosts.md#admission-and-scope).

This catalog is for UBC Vancouver only: Vancouver sources plus UBC-wide sources
shared with Vancouver. Campus-specific sources from other UBC campuses,
including UBC Okanagan, are out of scope.

## Data routes

- `prose:<key>` is a curated public article source in
  `data/prose/<key>/`, registered in
  [`prose/sources.ts`](../src/prose/sources.ts). Its `_coverage.json` records the
  declared inventory, exclusions, unavailable URLs and discovery notes.
- `host policy` means the host is admitted and has a reviewed category policy,
  but its HTML is not a separate prose source. Unit facts can still be present in
  the structured datasets below.
- `academic-calendar`, `courses`, `admissions`, `libraries`, `housing`,
  `finances` and `student-support` are structured datasets under `data/`.

Article counts below come from each source's `_coverage.json`.

## Vancouver faculties, schools and programs

| Unit                                       | Official host                                  | Public data                                                                                                                          |
| ------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Applied Science                            | `apsc.ubc.ca`                                  | `prose:applied-science` (1,564); `prose:applied-science-coop` (100); `engineering.ubc.ca` has a host policy                          |
| Architecture and Landscape Architecture    | `sala.ubc.ca`                                  | `prose:sala` (474)                                                                                                                   |
| Arts                                       | `www.arts.ubc.ca`                              | `prose:arts-advising` (1,070)                                                                                                        |
| Audiology and Speech Sciences              | `audiospeech.ubc.ca`                           | `prose:audiology-speech` (80)                                                                                                        |
| Biomedical Engineering                     | `bme.ubc.ca`                                   | `prose:biomedical-engineering` (405)                                                                                                 |
| Business                                   | `www.sauder.ubc.ca`                            | `prose:sauder` (628); `prose:sauder-undergraduate` (560)                                                                             |
| Community and Regional Planning            | `planning.ubc.ca`, `scarp.ubc.ca`              | `prose:planning` (149); `prose:scarp` (294)                                                                                          |
| Data Science                               | `datascience.ubc.ca`                           | `prose:data-science` (25)                                                                                                            |
| Dentistry                                  | `www.dentistry.ubc.ca`                         | `prose:dentistry` (1,131)                                                                                                            |
| Education                                  | `educ.ubc.ca`                                  | `prose:education` (1,696); `prose:professional-learning` (372) on `opl.educ.ubc.ca`                                                  |
| Extended Learning                          | `extendedlearning.ubc.ca`                      | `prose:extended-learning` (250); offerings also appear in `academic-calendar`                                                        |
| Forestry and Environmental Stewardship     | `forestry.ubc.ca`                              | `prose:forestry` (1,543)                                                                                                             |
| Graduate and Postdoctoral Studies          | `www.grad.ubc.ca`                              | `prose:graduate-studies` (3); `academic-calendar`                                                                                    |
| Health Leadership and Policy               | `apscpp.ubc.ca`                                | `prose:health-leadership` (7)                                                                                                        |
| Information                                | `ischool.ubc.ca`                               | `prose:information-school` (34)                                                                                                      |
| Interdisciplinary Studies Graduate Program | `isgp.ubc.ca`                                  | `prose:interdisciplinary-graduate` (27)                                                                                              |
| Journalism, Writing and Media              | `jwam.ubc.ca`                                  | `prose:journalism` (96)                                                                                                              |
| Kinesiology                                | `kin.educ.ubc.ca`                              | `prose:kinesiology` (135)                                                                                                            |
| Land and Food Systems                      | `www.landfood.ubc.ca`                          | `prose:land-food-systems` (1,029)                                                                                                    |
| Law                                        | `allard.ubc.ca`                                | `prose:law` (248)                                                                                                                    |
| Library                                    | `www.library.ubc.ca`, `answers.library.ubc.ca` | `prose:library` (45); `libraries`; the main site's prose host returns an anti-bot block page (see [Blocked source](#blocked-source)) |
| Medicine                                   | `www.med.ubc.ca`                               | `prose:medicine` (3,304)                                                                                                             |
| Music                                      | `music.ubc.ca`                                 | `prose:music` (80)                                                                                                                   |
| Nursing                                    | `macisaacnursing.ubc.ca`                       | `prose:nursing` (81)                                                                                                                 |
| Pharmaceutical Sciences                    | `pharmsci.ubc.ca`                              | `prose:pharmaceutical-sciences` (481)                                                                                                |
| Population and Public Health               | `spph.ubc.ca`                                  | `prose:public-health` (193)                                                                                                          |
| Public Policy and Global Affairs           | `sppga.ubc.ca`                                 | `prose:public-policy` (1,210)                                                                                                        |
| Social Work                                | `socialwork.ubc.ca`                            | `prose:social-work` (390)                                                                                                            |
| Vantage College                            | `vantagecollege.ubc.ca`                        | `prose:vantage-college` (94)                                                                                                         |

## Study levels

| Study level                                 | Official sources                                                                           | Public data                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Undergraduate admission and programs        | `you.ubc.ca`, `calendar.ubc.ca`, `undergraduatescholarships.ubc.ca`                        | `admissions`, `academic-calendar`, `courses`                                                                                                     |
| Undergraduate student services              | `students.ubc.ca`                                                                          | `prose:student-services` (464), `student-support`                                                                                                |
| Graduate and postdoctoral                   | `www.grad.ubc.ca`, `isgp.ubc.ca`                                                           | `prose:graduate-studies` (3), `prose:interdisciplinary-graduate` (27), `academic-calendar`                                                       |
| Professional and continuing studies         | `extendedlearning.ubc.ca`, `apscpp.ubc.ca`, `wpl.ubc.ca`, `opl.educ.ubc.ca`, faculty hosts | `prose:extended-learning`, `prose:workplace-learning` (283), `prose:professional-learning` (372), `prose:health-leadership`, `academic-calendar` |
| Co-operative education                      | `coop.ubc.ca`, `coop.apsc.ubc.ca`, `sciencecoop.ubc.ca`                                    | `prose:coop.ubc.ca`, `prose:applied-science-coop` (100), `prose:science-coop`                                                                    |
| Writing and dialogue centres                | `writing.library.ubc.ca`, `irshdc.ubc.ca`                                                  | `prose:writing-centre` (46), `prose:irshdc` (152)                                                                                                |
| Academic calendar, courses and requirements | `calendar.ubc.ca`                                                                          | `academic-calendar`, `courses`, `derived`                                                                                                        |
| Enrolment, tuition and awards               | `enrolmentservices.ubc.ca`, `you.ubc.ca`, `undergraduatescholarships.ubc.ca`               | `admissions`, `finances`                                                                                                                         |
| Convocation and graduation                  | `graduation.ubc.ca`, `ceremonies.ubc.ca`                                                   | `prose:graduation` (113)                                                                                                                         |
| Alumni features and magazine                | `magazine.alumni.ubc.ca`, `www.alumni.ubc.ca`                                              | `prose:alumni-magazine` (1,534), `prose:www.alumni.ubc.ca` (220)                                                                                 |

## Blocked source

| Host                 | Observed request                       | Refusal                                                                                                                                                                         |
| -------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `www.library.ubc.ca` | `https://www.library.ubc.ca/services/` | HTTP 200 anti-bot page with "Your request was blocked because our system detected unusual activity." The request used browser-identical headers. The unit uses `prose:library`. |

`www.sauder.ubc.ca` returns its public pages to browser-identical request
headers; `prose:sauder` collected the scoped program and student sections.

## Limits

`prose` completion covers each declared source inventory and the eligible links
discovered from it. It does not prove that an unlinked page, an authenticated
application or a dynamic search result was captured. Check each source's
`_coverage.json` before treating its article count as exhaustive.

Some units publish program requirements in the structured `academic-calendar`
and `courses` datasets rather than in prose. Those datasets remain the
authoritative route for calendar and course requirements.
