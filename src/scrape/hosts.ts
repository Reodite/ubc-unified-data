import { readFileSync } from "node:fs";
import { OFF_TOPIC_HOSTS } from "./host-notes.ts";
import { MIRROR_HOST_SOURCES } from "./mirrors.ts";
import type { HostSource } from "./model.ts";
import { pathSectionScope, publicPageScope } from "./scope.ts";

/**
 * Registered hosts that no longer serve their own prose. Content is collected once, from the
 * canonical host that replaced them, so the retired inventory records the move instead of
 * duplicating it or reporting an unreachable source.
 */
export const RETIRED_HOSTS: Record<string, string> = {
  "athletics.ubc.ca": "No public website remains; the host redirects to the CMS website-request form.",
  "barber.library.ubc.ca": "Site relocated to https://maa.library.ubc.ca/; content is collected under that host.",
  "coaching.hr.ubc.ca": "Site redirects to https://hr.ubc.ca/; content is collected under that host.",
  "distancelearning.ubc.ca": "Site redirects to https://students.ubc.ca/; content is collected under that host.",
  "facilities.lsi.ubc.ca": "Site redirects to https://lsi.ubc.ca/; content is collected under that host.",
  "hss.library.ubc.ca": "Site redirects to https://koerner.library.ubc.ca/; content is collected under that host.",
  "pcpe.health.ubc.ca": "Site redirects to https://health.ubc.ca/; content is collected under that host.",
  "talent.hr.ubc.ca": "Site redirects to https://hr.ubc.ca/; content is collected under that host.",
  "tbc.health.ubc.ca": "Site redirects to https://health.ubc.ca/; content is collected under that host.",
  "www.brc.ubc.ca": "Site redirects to https://bme.ubc.ca/; content is collected under that host.",
  "www.cmdr.ubc.ca": "Site redirects to https://cmdr.ubc.ca/; content is collected under that host.",
  "www.greencollege.ubc.ca": "Site redirects to https://greencollege.ubc.ca/; content is collected under that host.",
  "www.hr.ubc.ca": "Site redirects to https://hr.ubc.ca/; content is collected under that host.",
  "www.mel.ubc.ca": "Site redirects to https://mhlp.ubc.ca/; content is collected under that host.",
  "www.microbiology.ubc.ca": "Site redirects to https://mbim.ubc.ca/; content is collected under that host.",
  "www.ors.ubc.ca": "Site redirects to https://ors.ubc.ca/; content is collected under that host.",
  "www.physics.ubc.ca": "Site redirects to https://phas.ubc.ca/; content is collected under that host.",
  "www.research.ubc.ca": "Site redirects to https://research.ubc.ca/; content is collected under that host.",
  "www.science.ubc.ca": "Site redirects to https://science.ubc.ca/; content is collected under that host.",
  "www.sciencecoop.ubc.ca": "Site redirects to https://sciencecoop.ubc.ca/; content is collected under that host.",
  "www.sustain.ubc.ca": "Site redirects to https://sustain.ubc.ca/; content is collected under that host.",
  "cr.med.ubc.ca":
    "Site redirects to https://mdprogram.med.ubc.ca/about/curriculum/; content is collected under that host.",
  "enterpriseriskassurance.ubc.ca": "Site relocated to https://era.ubc.ca/; content is collected under that host.",
  "entrepreneurship.ubc.ca": "Site relocated to https://innovation.ubc.ca/; content is collected under that host.",
  "eplt.educ.ubc.ca": "No public website remains; the host redirects to the CMS website-request form.",
  "faculty-staff.ubc.ca": "Site redirects to https://ubctoday.ubc.ca/; content is collected under that host.",
  "globalhealth.pediatrics.ubc.ca": "No public website remains; the host redirects to the CMS website-request form.",
  "ies.ubc.ca": "Site redirects to https://ces.ubc.ca/; content is collected under that host.",
  "journalism.ubc.ca": "Site relocated to https://jwam.ubc.ca/; content is collected under that host.",
  "kin.ubc.ca": "Site relocated to https://kin.educ.ubc.ca/; content is collected under that host.",
  "rms.ubc.ca": "Site relocated to https://srs.ubc.ca/; content is collected under that host.",
  "security.ubc.ca": "Site relocated to https://communitysafety.ubc.ca/; content is collected under that host.",
  "soci.ubc.ca": "Site redirects to https://sociology.ubc.ca/; content is collected under that host.",
  "urology.ubc.ca": "Site relocated to https://urology.med.ubc.ca/; content is collected under that host.",
  "wine.landfood.ubc.ca": "Site relocated to https://wine.ubc.ca/; content is collected under that host.",
  "www.cellphys.ubc.ca": "Site relocated to https://cps.med.ubc.ca/; content is collected under that host.",
  "www.derm.ubc.ca": "Site relocated to https://derm.med.ubc.ca/; content is collected under that host.",
  "www.medicine.ubc.ca": "Site relocated to https://medicine.med.ubc.ca/; content is collected under that host.",
  "www.ophthalmology.ubc.ca":
    "Site relocated to https://ophthalmology.med.ubc.ca/; content is collected under that host.",
  "www.orthosurgery.ubc.ca":
    "Site relocated to https://orthopaedics.med.ubc.ca/; content is collected under that host.",
  "www.radiology.ubc.ca": "Site relocated to https://radiology.med.ubc.ca/; content is collected under that host.",
  "www.rec.ubc.ca": "No public website remains; the host redirects to the CMS website-request form.",
  "www.treasury.ubc.ca": "Site relocated to https://finance.ubc.ca/; content is collected under that host.",
  "www.uilo.ubc.ca": "Site relocated to https://innovation.ubc.ca/; content is collected under that host.",
  "www.zoology.ubc.ca": "Site serves its content from https://zoology.ubc.ca/; content is collected under that host.",
};

export const LIVE_HOST_SOURCES: HostSource[] = [
  {
    title: "Workday student tutorials",
    host: "workday.students.ubc.ca",
    campus: null,
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://workday.students.ubc.ca/"],
    sitemaps: ["https://workday.students.ubc.ca/wp-sitemap.xml"],
  },
  {
    title: "Vancouver student housing articles and guidance",
    host: "vancouver.housing.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://vancouver.housing.ubc.ca/"],
    sitemaps: ["https://vancouver.housing.ubc.ca/wp-sitemap.xml"],
  },
  {
    title: "Learning Technology Hub guides",
    host: "lthub.ubc.ca",
    campus: null,
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    sitemaps: ["https://lthub.ubc.ca/wp-sitemap.xml"],
  },
  {
    title: "Learning Commons articles and study guidance",
    host: "learningcommons.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://learningcommons.ubc.ca/"],
    sitemaps: ["https://learningcommons.ubc.ca/wp-sitemap.xml"],
  },
  {
    title: "Academic integrity guidance",
    host: "academicintegrity.ubc.ca",
    campus: null,
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://academicintegrity.ubc.ca/"],
    sitemaps: ["https://academicintegrity.ubc.ca/wp-sitemap.xml"],
  },
  {
    title: "Arts programs, advising and student support",
    host: "www.arts.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts", "news", "arts-program"],
    scope: publicPageScope,
    roots: ["https://www.arts.ubc.ca/"],
    selectors: [".entry-content", "article", "main"],
  },
  {
    title: "myBCom undergraduate handbook and articles",
    host: "mybcom.sauder.ubc.ca",
    campus: "vancouver",
    strategy: "sitemap",
    scope: publicPageScope,
    roots: ["https://mybcom.sauder.ubc.ca/"],
    sitemaps: ["https://mybcom.sauder.ubc.ca/sitemap.xml"],
    selectors: [".main-content .panel-content", ".main-content"],
  },
  {
    title: "Science guidance and advising",
    host: "science.ubc.ca",
    campus: "vancouver",
    strategy: "drupal",
    drupalTypes: [
      "ubc_page",
      "ubc_landing_page",
      "student_resource",
      "program_specialization",
      "blog",
      "ubc_announcement",
    ],
    scope: publicPageScope,
    roots: ["https://science.ubc.ca/"],
    sitemaps: ["https://science.ubc.ca/sitemap.xml"],
    selectors: ["#unit-content > main"],
  },
  {
    title: "Science Co-op guidance",
    host: "sciencecoop.ubc.ca",
    campus: "vancouver",
    strategy: "drupal",
    drupalTypes: ["ubc_page", "ubc_landing_page", "ubc_blog", "ubc_announcement"],
    scope: publicPageScope,
    roots: ["https://sciencecoop.ubc.ca/"],
    sitemaps: ["https://sciencecoop.ubc.ca/sitemap.xml"],
    selectors: ["#unit-content > main"],
  },
  {
    title: "Go Global programs and guidance",
    host: "goglobal.ubc.ca",
    campus: null,
    strategy: "drupal",
    drupalTypes: ["exchange", "faq", "summer_abroad", "ubc_page", "ubc_landing_page", "ubc_announcement"],
    scope: publicPageScope,
    roots: ["https://goglobal.ubc.ca/"],
    sitemaps: ["https://goglobal.ubc.ca/sitemap.xml"],
    selectors: ["#unit-content > main"],
  },
  {
    title: "Library Ask Us questions and answers",
    host: "answers.library.ubc.ca",
    campus: null,
    strategy: "sitemap",
    scope: (url, title) =>
      publicPageScope(url, title) ??
      (/^\/askus\/faq\/\d+\/?$/.test(new URL(url).pathname)
        ? null
        : "Outside the public Ask Us FAQ article collection."),
    sitemaps: ["https://answers.library.ubc.ca/sitemap.xml"],
    selectors: [".s-la-faq-answer"],
  },
  {
    title: "Graduation at UBC: convocation, eligibility and ceremony guidance",
    host: "graduation.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://graduation.ubc.ca/"],
    sitemaps: ["https://graduation.ubc.ca/sitemap_index.xml"],
  },
  {
    title: "UBC Magazine: alumni features, research stories and university life",
    host: "magazine.alumni.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: (url, title) =>
      publicPageScope(url, title) ??
      (/(?:UBC\s+)?Okanagan|UBCO/i.test(title ?? "") || /okanagan|ubco/i.test(new URL(url).pathname)
        ? "UBC Okanagan story is outside Vancouver scope."
        : null),
    roots: ["https://magazine.alumni.ubc.ca/"],
    sitemaps: ["https://magazine.alumni.ubc.ca/sitemap.xml"],
  },
  {
    title: "UBC Workplace Learning: professional and continuing education programs",
    host: "wpl.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://wpl.ubc.ca/"],
    sitemaps: ["https://wpl.ubc.ca/sitemap.xml"],
  },
  {
    title: "Applied Science Co-op: engineering and nursing work placements",
    host: "coop.apsc.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://coop.apsc.ubc.ca/"],
    sitemaps: ["https://coop.apsc.ubc.ca/sitemap.xml"],
  },
  {
    title: "Indian Residential School History and Dialogue Centre",
    host: "irshdc.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://irshdc.ubc.ca/"],
    sitemaps: ["https://irshdc.ubc.ca/sitemap.xml"],
  },
  {
    title: "Centre for Writing and Scholarly Communication guidance",
    host: "writing.library.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://writing.library.ubc.ca/"],
    sitemaps: ["https://writing.library.ubc.ca/sitemap.xml"],
  },
  {
    title: "Faculty of Education professional learning programs",
    host: "opl.educ.ubc.ca",
    campus: "vancouver",
    strategy: "wordpress",
    wordpressTypes: ["pages", "posts"],
    scope: publicPageScope,
    roots: ["https://opl.educ.ubc.ca/"],
    sitemaps: ["https://opl.educ.ubc.ca/sitemap.xml"],
  },
  {
    title: "Department of Earth, Ocean and Atmospheric Sciences programs and research",
    host: "www.eoas.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://www.eoas.ubc.ca/"],
  },
  {
    title: "Department of Zoology programs and research",
    host: "zoology.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://zoology.ubc.ca/"],
  },
  {
    title: "Applied Science programs, research and student services",
    host: "apsc.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://apsc.ubc.ca/"],
  },
  {
    title: "Dentistry programs, clinics and research",
    host: "www.dentistry.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://www.dentistry.ubc.ca/"],
  },
  {
    title: "Education programs, research and student services",
    host: "educ.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://educ.ubc.ca/"],
  },
  {
    title: "Forestry and environmental stewardship programs and research",
    host: "forestry.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://forestry.ubc.ca/"],
  },
  {
    title: "Land and Food Systems programs and research",
    host: "www.landfood.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://www.landfood.ubc.ca/"],
  },
  {
    title: "Faculty of Medicine programs, research and student services",
    host: "www.med.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://www.med.ubc.ca/"],
  },
  {
    title: "Pharmaceutical Sciences programs and research",
    host: "pharmsci.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://pharmsci.ubc.ca/"],
  },
  {
    title: "Public Policy and Global Affairs programs and research",
    host: "sppga.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["program", "programs", "admissions", "research", "about", "people", "news", "events"],
      "Outside the School of Public Policy and Global Affairs' program, research and news pages.",
    ),
    roots: ["https://sppga.ubc.ca/"],
  },
  {
    title: "Student services, health, housing and academic support",
    host: "students.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://students.ubc.ca/"],
  },
  {
    title: "UBC Sauder School of Business programs and student services",
    host: "www.sauder.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["programs", "about-ubc-sauder", "current-students", "executive-education", "alumni", "support-sauder"],
      "Outside Sauder's program, student and school-information sections.",
    ),
    roots: ["https://www.sauder.ubc.ca/"],
  },
  {
    title: "School of Architecture and Landscape Architecture programs and research",
    host: "sala.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: (url, title) =>
      /^\/(?:course|program|guides?)\/?$|^\/(?:project-category|research-category)(?:\/|$)/.test(new URL(url).pathname)
        ? "Taxonomy archive without article prose."
        : publicPageScope(url, title),
    roots: ["https://sala.ubc.ca/"],
  },
  {
    title: "School of Community and Regional Planning programs and research",
    host: "planning.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      [
        "about-us",
        "planning-development",
        "sustainability",
        "transportation",
        "ncap",
        "community",
        "programs",
        "admissions",
      ],
      "Outside SCARP's program, research and community sections.",
    ),
    roots: [
      "https://planning.ubc.ca/about-us/",
      "https://planning.ubc.ca/planning-development/",
      "https://planning.ubc.ca/sustainability/",
      "https://planning.ubc.ca/transportation/",
      "https://planning.ubc.ca/ncap/",
      "https://planning.ubc.ca/community/",
    ],
  },
  {
    title: "School of Information programs and research",
    host: "ischool.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["programs", "degree", "about", "graduate", "admissions", "research", "student", "students"],
      "Outside the iSchool's program, research and student-information sections.",
    ),
    roots: ["https://ischool.ubc.ca/"],
  },
  {
    title: "School of Journalism, Writing and Media programs and research",
    host: "jwam.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["undergraduate", "graduate", "courses", "jrnl-courses", "about", "research", "programs", "admissions"],
      "Outside the school's program, course and research sections.",
    ),
    roots: ["https://journalism.ubc.ca/"],
  },
  {
    title: "School of Kinesiology programs and research",
    host: "kin.educ.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["research", "outreach", "undergraduate", "alumni", "global-reach", "graduate", "about", "admissions"],
      "Outside Kinesiology's program, research and alumni sections.",
    ),
    roots: ["https://kin.ubc.ca/"],
  },
  {
    title: "Graduate and Postdoctoral Studies admissions, awards and supervision",
    host: "www.grad.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    preservePage: ["/prospective-students/graduate-degree-programs"],
    scope: pathSectionScope(
      [
        "prospective-students",
        "current-students",
        "scholarships-awards-funding",
        "supervision",
        "country",
        "deadlines",
        "faq",
        "forms",
        "awards",
        "graduate-degree-programs-admin-faculties",
      ],
      "Outside the graduate program, admissions, funding and supervision sections.",
    ),
    roots: [
      "https://www.grad.ubc.ca/prospective-students",
      "https://www.grad.ubc.ca/scholarships-awards-funding",
      "https://www.grad.ubc.ca/supervision",
    ],
  },
  {
    title: "Peter A. Allard School of Law programs and research",
    host: "allard.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["programs", "research", "community-clinics"],
      "Outside the Allard School's program, research and clinic sections.",
    ),
    roots: ["https://allard.ubc.ca/"],
  },
  {
    title: "School of Music programs, research and student services",
    host: "music.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      [
        "about",
        "programs",
        "admissions",
        "ensembles",
        "research",
        "graduate",
        "undergraduate",
        "student",
        "degree-programs",
        "diplomas",
        "dual-degrees",
        "exchange-programs",
        "continuing-education",
      ],
      "Outside the School of Music's program, ensemble and research sections.",
      [
        "application-requirements-by-program",
        "audition-requirements-undergraduate",
        "auditions",
        "bachelor-of-arts-in-music",
        "bachelor-of-music-bmus",
        "degree-programs",
        "degrees-at-a-glance",
        "diplomas",
        "doctor-of-musical-arts",
        "doctor-of-philosophy-phd",
        "dual-degrees",
        "ensemble-auditions",
        "exchange-programs",
        "graduate-program",
        "master-of-music",
        "overview-nondegree-education",
        "overview-of-undergraduate-degrees",
        "undergraduate-program",
      ],
    ),
    roots: ["https://music.ubc.ca/"],
  },
  {
    title: "School of Nursing programs, research and student services",
    host: "macisaacnursing.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["undergraduate", "graduate", "about", "research", "admissions", "student"],
      "Outside the School of Nursing's program, research and student-information sections.",
      [
        "admission-average-gpa-calculation-bsn-admissions",
        "admissions-4",
        "admissions-third-year-eligible-bachelor-of-science-in-nursing",
        "applying-for-nursing-degree",
        "awards-scholarships-and-bursaries",
        "bachelor-of-science-in-nursing-bsn",
        "bc-transfer-guide-bsn-admissions",
        "bsn-admission-requirements",
        "bsn-admissions-transfer-credit-hap-course-for-current-ubc-students",
        "bsn-award-application-list-of-activities",
        "bsn-clinical-placement-and-lab-supplies",
        "considering-ubc-vancouver-bsn-program-to-become-registered-nurse",
        "doctor-of-philosophy-in-nursing-phd",
        "graduate-learning",
        "graduate-placements-partners",
        "graduate-students",
        "indigenous-applicants",
        "information-for-indigenous-applicants",
        "master-of-science-in-nursing",
        "master-of-science-in-nursing-msn-program-details",
        "other-programs",
        "post-admission-program-requirements",
        "practice-education-requirements",
        "prospective-students",
        "ubc-model-for-nursing",
        "undergraduate-learning",
        "undergraduate-research-experience",
      ],
    ),
    roots: ["https://macisaacnursing.ubc.ca/"],
  },
  {
    title: "School of Social Work programs and research",
    host: "socialwork.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      [
        "about",
        "prospective-students",
        "continuing-education-and-certificate-programs",
        "news",
        "section",
        "course",
        "programs",
        "admissions",
        "research",
        "field",
      ],
      "Outside Social Work's program, research and field-education sections.",
    ),
    roots: ["https://socialwork.ubc.ca/"],
  },
  {
    title: "School of Population and Public Health programs and research",
    host: "spph.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["mha", "residency-program", "msc-oeh", "mph", "mgh", "redi", "about", "research", "programs", "admissions"],
      "Outside SPPH's degree, research and admissions sections.",
    ),
    roots: ["https://spph.ubc.ca/"],
  },
  {
    title: "Vantage College programs and student services",
    host: "vantagecollege.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["about", "programs", "admissions", "current-students", "blog"],
      "Outside Vantage College's program, admission and student-information sections.",
    ),
    roots: ["https://www.vantagecollege.ubc.ca/"],
  },
  {
    title: "Interdisciplinary Studies Graduate Program",
    host: "isgp.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["about", "prospective-students", "current-students", "programs", "admissions", "nexus"],
      "Outside ISGP's program, admission and student-information sections.",
    ),
    roots: ["https://www.isgp.ubc.ca/"],
  },
  {
    title: "School of Audiology and Speech Sciences programs and research",
    host: "audiospeech.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      ["about", "prospective-students", "research", "programs", "admissions", "clinical-education-resources"],
      "Outside the school's program, research and clinical-education sections.",
    ),
    roots: ["https://audiospeech.ubc.ca/"],
  },
  {
    title: "Biomedical Engineering programs and research",
    host: "bme.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://bme.ubc.ca/"],
  },
  {
    title: "School of Community and Regional Planning news, programs and research",
    host: "scarp.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://scarp.ubc.ca/"],
  },
  {
    title: "Data Science programs and research",
    host: "datascience.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: ["https://datascience.ubc.ca/"],
  },
  {
    title: "Master of Health Leadership and Policy program",
    host: "apscpp.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: (url, title) =>
      publicPageScope(url, title) ??
      (/^\/why-ubc-mel-mhlp(?:\/|$)/.test(new URL(url).pathname) ? null : "Outside the MHLP program section."),
    roots: ["https://apscpp.ubc.ca/why-ubc-mel-mhlp/"],
  },
  {
    title: "Continuing and professional education programs",
    host: "extendedlearning.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: pathSectionScope(
      [
        "about",
        "about-us",
        "programs-credentials",
        "areas-study",
        "registration-info",
        "admissions",
        "courses-programs",
      ],
      "Outside UBC Extended Learning's program and registration sections.",
    ),
    roots: ["https://extendedlearning.ubc.ca/"],
  },
  {
    title: "UBC Department of Mathematics",
    host: "www.math.ubc.ca",
    campus: "vancouver",
    strategy: "sitemap",
    sitemaps: ["https://www.math.ubc.ca/sitemap.xml"],
    scope: publicPageScope,
    roots: ["https://www.math.ubc.ca/"],
  },
  {
    title: "Morris and Helen Belkin Art Gallery",
    host: "www.belkin.ubc.ca",
    campus: "vancouver",
    strategy: "sitemap",
    sitemaps: [
      "https://belkin.ubc.ca/post-sitemap.xml",
      "https://belkin.ubc.ca/page-sitemap.xml",
      "https://belkin.ubc.ca/article-sitemap.xml",
      "https://belkin.ubc.ca/exhibitions-sitemap.xml",
      "https://belkin.ubc.ca/curations-sitemap.xml",
      "https://belkin.ubc.ca/publications-sitemap.xml",
    ],
    scope: publicPageScope,
    roots: ["https://www.belkin.ubc.ca/"],
  },
  {
    title: "UBC Department of Chemistry",
    host: "chem.ubc.ca",
    campus: "vancouver",
    strategy: "links",
    scope: pathSectionScope(
      [
        "about",
        "admissions",
        "advising",
        "affiliated-research-centres",
        "alumni",
        "awards",
        "career-resources",
        "contact",
        "course-archive",
        "course-requirements",
        "courses",
        "current-graduates",
        "department-resources",
        "events",
        "facilities",
        "faculty",
        "focus-areas",
        "forms-files",
        "giving",
        "graduate",
        "news",
        "people",
        "programs",
        "research",
        "safety",
        "seminars",
        "undergraduate",
      ],
      "Publication record outside the department's academic and program sections.",
    ),
    roots: ["https://chem.ubc.ca/"],
  },
  {
    title: "UBC Michael Smith Laboratories",
    host: "www.msl.ubc.ca",
    campus: "vancouver",
    strategy: "sitemap",
    sitemaps: ["https://www.msl.ubc.ca/sitemap.xml"],
    scope: publicPageScope,
    roots: ["https://www.msl.ubc.ca/"],
  },
  {
    title: "UBC Mathematics Outreach programs",
    host: "outreach.math.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    selectors: ["#contentcentre"],
    roots: ["https://outreach.math.ubc.ca/"],
  },
  {
    title: "Systopia research group",
    host: "systopia.cs.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    selectors: [".container-fluid"],
    roots: ["https://systopia.cs.ubc.ca/"],
  },
  {
    title: "Relational Lexicography project",
    host: "rel-lex.arts.ubc.ca",
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    selectors: [".elementor-413"],
    roots: ["https://rel-lex.arts.ubc.ca/"],
  },
  {
    title: "Division of Geriatrics residency and education",
    host: "geriatrics.med.ubc.ca",
    campus: "vancouver",
    strategy: "links",
    scope: publicPageScope,
    roots: ["https://geriatrics.med.ubc.ca/"],
  },
  {
    title: "Back the 'Birds campaign",
    host: "backthebirds.ubc.ca",
    campus: "vancouver",
    strategy: "links",
    scope: publicPageScope,
    selectors: [".content"],
    roots: ["https://backthebirds.ubc.ca/"],
  },
  {
    title: "Pacific Institute of Theoretical Physics",
    host: "pitp.phas.ubc.ca",
    campus: "vancouver",
    strategy: "links",
    scope: publicPageScope,
    selectors: ["body"],
    roots: [
      "https://pitp.phas.ubc.ca/index.html",
      "https://pitp.phas.ubc.ca/geninfo/index.html",
      "https://pitp.phas.ubc.ca/research/index.html",
      "https://pitp.phas.ubc.ca/upcoming/index.html",
      "https://pitp.phas.ubc.ca/links/index.html",
    ],
  },
];

interface HostList {
  hosts: string[];
  rejected: Record<string, string>;
  inactive: Record<string, string>;
}

const hostList = JSON.parse(readFileSync(new URL("./host-list.json", import.meta.url), "utf8")) as HostList;

export function normalizeHost(value: string): string {
  if (typeof value !== "string" || !value || /[\s/@:#?\\]/.test(value)) throw new Error("Invalid hostname");
  const host = new URL(`https://${value}`).hostname.toLowerCase().replace(/\.$/, "");
  if (host !== "ubc.ca" && !host.endsWith(".ubc.ca")) throw new Error("Not an official UBC hostname");
  if (
    !/^[a-z0-9.-]+$/.test(host) ||
    host.split(".").some((part) => !part || part.startsWith("-") || part.endsWith("-"))
  )
    throw new Error("Invalid hostname");
  return host;
}

export function registeredHostnames(): string[] {
  const curated = [...LIVE_HOST_SOURCES, ...MIRROR_HOST_SOURCES.map((definition) => definition.source)].map(
    (source) => source.host,
  );
  return [...new Set([...curated, ...hostList.hosts])].sort();
}

export function inactiveHostReasons(): Readonly<Record<string, string>> {
  return { ...Object.fromEntries(Object.entries(OFF_TOPIC_HOSTS)), ...hostList.inactive };
}

function derivedSource(hostname: string): HostSource {
  const host = normalizeHost(hostname);
  return {
    title: host,
    host,
    campus: "vancouver",
    strategy: "auto",
    scope: publicPageScope,
    roots: [`https://${host}/`],
  };
}

/** Build one source for every known host that is not rejected, using curated overrides first. */
export function hostSources(extraHostnames: readonly string[] = registeredHostnames()): HostSource[] {
  const curated = [...LIVE_HOST_SOURCES, ...MIRROR_HOST_SOURCES.map((definition) => definition.source)];
  const covered = new Set(curated.map((source) => source.host));
  const derived = [...new Set(extraHostnames.map(normalizeHost))]
    .filter((host) => !hostList.rejected[host] && !covered.has(host))
    .sort()
    .map(derivedSource);
  return [...curated, ...derived].map((source) =>
    RETIRED_HOSTS[source.host] ? { ...source, retired: RETIRED_HOSTS[source.host] } : source,
  );
}

export function activeHostSources(): HostSource[] {
  const inactive = inactiveHostReasons();
  return hostSources().filter((source) => !source.retired && !inactive[source.host]);
}
