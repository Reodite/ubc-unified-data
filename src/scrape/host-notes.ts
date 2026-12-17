/**
 * Recorded reasons a registered UBC Vancouver host has no prose articles.
 *
 * Every host either produces articles or appears here. A dropped host is no longer
 * registered; a retained host stays registered because its site is alive but cannot be
 * collected (robots, an access block, no prose surface) or its content is not Vancouver's.
 * Duplicate entries name the host whose source holds the same content. An off-topic host is
 * live and readable, but its homepage review found no UBC Vancouver course, program, research
 * or annual-report information.
 */

export const OFF_TOPIC_HOSTS: Readonly<Record<string, string>> = {
  "3pg.forestry.ubc.ca":
    "Manual and tutorials for a third-party forest growth model, not UBC courses, programs or research.",
  "aboriginal.landfood.ubc.ca": "Empty plant-use database template pages that link to e-flora; no UBC content.",
  "acal50.linguistics.ubc.ca": "Microsite for the 2019 ACAL50 linguistics conference; no lasting UBC program content.",
  "acasymposium.arts.ubc.ca": "Annual student-chapter conference microsite, not UBC courses, programs or research.",
  "acasymposium.slais.ubc.ca": "Single 2014 symposium microsite for the archival studies student chapter.",
  "acscongress.arts.ubc.ca": "Microsite for ACAM events at Congress 2019; no lasting UBC program or research content.",
  "actiontheory.research.educ.ubc.ca": "Broken blog template with an unrendered loop query and no article content.",
  "addictionmedicine.med.ubc.ca": "Site notice says it is being updated and only links elsewhere; no program content.",
  "afclc.lled.educ.ubc.ca": "Default UBC site template with theme labels only; no project content.",
  "ahf.irshdc.ubc.ca": "Archive of the Aboriginal Healing Foundation, closed in 2014; not UBC programs or research.",
  "ahva.air.arts.ubc.ca": "Departmental internal resources behind CWL login: forms and staff admin.",
  "air.arts.ubc.ca": "Faculty of Arts internal resources portal behind CWL login, not public UBC information.",
  "alessandrasantos.arts.ubc.ca": "Personal faculty profile page, one person's bio and degrees",
  "alumnicentre.ubc.ca": "Alumni Centre wedding and event rental venue; no UBC academic content.",
  "ambassadors.ubc.ca": "Conferences and accommodation booking footer; no UBC academic content.",
  "amne.air.arts.ubc.ca": "Department hiring and admin forms behind CWL login; no public course content.",
  "anth.air.arts.ubc.ca": "Department internal policies and directory behind CWL login.",
  "apm.iar.ubc.ca": "Asia Pacific Memo serial publication of short articles, not a UBC program or research page.",
  "appliedone.apsc.ubc.ca": "Fundraising microsite for a building campaign; no UBC programs or research.",
  "apply.ece.ubc.ca": "Job application login portal, not UBC course, program or research information.",
  "apply.med.ubc.ca": "Grants and funding login portal, not UBC course, program or research information.",
  "apply.research.ubc.ca": "Research competition application login portal with no explanatory content.",
  "apply.tlef.ubc.ca": "Funding application login portal; only a short fund description, no site content.",
  "aqc25.phas.ubc.ca": "Single 2025 conference microsite; no lasting UBC program or research content.",
  "arc.ubc.ca": "Database of a historic London bookshop catalogue; not UBC information.",
  "asc.air.arts.ubc.ca": "Arts Service Centre internal Workday support portal for faculty and staff.",
  "aseezoneiv2022.engineering.ubc.ca":
    "Microsite for a past 2022 engineering education conference; no UBC program or research information.",
  "asia.air.arts.ubc.ca": "Asian Studies internal resources behind CWL login: forms and room booking.",
  "atom.moa.ubc.ca": "Archival catalogue database interface of records, not UBC prose about programs or research.",
  "auschwitz75.arts.ubc.ca": "Microsite for a 2020 commemorative event; no lasting UBC program or research reference.",
  "auschwitzacademicguide.arts.ubc.ca":
    "Companion site to a published book on Auschwitz; a publication, not UBC information.",
  "backthebirds.ubc.ca": "Athletics donation campaign page with counters; no UBC information content.",
  "barn.lsi.ubc.ca": "Default UBC CMS placeholder page with only department links.",
  "bartlett.chem.ubc.ca": "Unfilled theme placeholder with editing instructions only.",
  "bcbreathoflife.arts.ubc.ca": "2017 single-event institute microsite; no lasting program or research content.",
  "beaconjournal.arts.ubc.ca":
    "Undergraduate multimedia journal of student work; a publication, not UBC program information.",
  "bhakha.arts.ubc.ca": "Symposium and workshop microsite for one 2026 event; no lasting UBC program information.",
  "bigtrees.forestry.ubc.ca":
    "BC BigTree Registry nomination pages; a public tree registry, not UBC program information.",
  "biobank.mbim.ubc.ca": "Placeholder page under reconstruction, no UBC information.",
  "biomedicalinnovation.pathways.med.ubc.ca":
    "Pathways magazine feature issue; a publication, not UBC program information.",
  "bozenakarwowska.arts.ubc.ca": "One professor's personal site listing her books and articles.",
  "brainhealth.pathways.med.ubc.ca": "Pathways magazine feature issue; a publication, not UBC program information.",
  "brainpalmseq.med.ubc.ca": "Interactive RNA-seq expression database, a data tool not prose",
  "brand.apsc.ubc.ca": "Internal Applied Science brand-standards manual; not public UBC information.",
  "brand.ubc.ca": "UBC brand guidelines for staff communications; not UBC course, program or research information.",
  "breadthba.air.arts.ubc.ca": "Internal curriculum administration portal behind CWL login, not a public program page.",
  "brumerlab.msl.ubc.ca": "Unfinished lab site whose homepage is a Hello World Slider placeholder post.",
  "cameronchildandteenstudies.psych.ubc.ca": "One professor's personal homepage with bio and contact details",
  "camps.ubc.ca": "Paid youth camp registration pages under UBC Recreation, not academic programs.",
  "carbon.forestry.ubc.ca": "Single forest carbon policy working paper; a publication rather than UBC information.",
  "carnap.philosophy.ubc.ca": "Software framework page, a logic teaching tool, not UBC information",
  "cases.open.ubc.ca": "Open educational case-study collection; a teaching publication rather than UBC information.",
  "ccfi.educ.ubc.ca": "Redirect stub that states it is only for redirection to other UBC pages.",
  "cdnjfl.allard.ubc.ca": "Canadian Journal of Family Law; an academic journal published at UBC, not UBC information.",
  "cecilgreenpark.ubc.ca": "Wedding and event rental venue, no UBC course or research content",
  "celebrateresearch.ubc.ca": "Defunct 2012 event page announcing the event ended",
  "cellpalmseq.med.ubc.ca": "Interactive RNA-seq expression database tool",
  "cene.air.arts.ubc.ca": "Departmental internal resources behind CWL login: forms and room booking.",
  "ces-eec.arts.ubc.ca": "Archive of 2011-2015 Canadian Election Studies data; not about UBC.",
  "ces.air.arts.ubc.ca": "Centre internal administration and forms behind CWL login.",
  "chondrules.phas.ubc.ca": "2017 conference microsite with dates and organizers only",
  "chung.library.ubc.ca": "Only a captcha bot-wall was collected; no readable UBC content.",
  "circle.ubc.ca": "Institutional repository of theses and conference papers; published works, not UBC information.",
  "clf.ubc.ca": "Web design framework documentation, not UBC courses, programs or research.",
  "cljohnson.eoas.ubc.ca": "One professor's personal site with a personal section.",
  "cms.med.ubc.ca": "Login page for a hosted web publishing service, not UBC content.",
  "cogs.air.arts.ubc.ca": "Login-only internal page with a single welcome line and no content.",
  "coll-anth.anth.ubc.ca": "Collaborative Anthropologies journal hosted at UBC; a publication, not UBC information.",
  "collection.belkin.ubc.ca": "Artwork catalogue database with search fields, not explanatory UBC prose.",
  "collections.beatymuseum.ubc.ca": "Beaty Museum specimen catalogue database.",
  "comm.air.arts.ubc.ca": "Internal Arts communications service page behind CWL login, not courses or research.",
  "commons.allard.ubc.ca":
    "Allard Research Commons repository of books, theses and working papers; a publication archive.",
  "community.grad.ubc.ca": "CWL login gate for a graduate student discussion forum.",
  "coursehelp.ubc.ca": "UBCO course chatbot software, not a UBC Vancouver information site.",
  "covid19.ubc.ca": "Replaced pandemic page that only points to current communicable disease guidance.",
  "cpdjournalclub.med.ubc.ca": "Stale 2012/2013 continuing education journal club microsite.",
  "creativewriting.ubc.ca": "Rendered page is only a bot-block notice; no program content was collected.",
  "croft.mech.ubc.ca": "Personal homepage of one professor with bio and photo.",
  "crowdfundraising.ubc.ca": "Donation campaign page for one student team, not UBC information.",
  "crwr.air.arts.ubc.ca": "Creative Writing internal admin forms and handbooks behind CWL login.",
  "csl.ubc.ca": "404 page that points readers to a moved UBC community learning site.",
  "cuttingedge.isgp.ubc.ca":
    "Student-run peer-reviewed ISGP journal; a publication, not UBC program or research information.",
  "cv.obgyn.ubc.ca": "Sign-in portal with no public information.",
  "cwed.spph.ubc.ca": "Workplace exposure database project, a data resource rather than UBC prose.",
  "cws.landfood.ubc.ca": "Microsite for a past 2023 symposium.",
  "dais.chbe.ubc.ca": "Personal homepage of one professor with contact details.",
  "data.library.ubc.ca": "Data repository interface for licensed datasets and files, not UBC prose.",
  "dawn7.phas.ubc.ca": "One-off 2024 conference microsite, not UBC program or research information",
  "dcd14.osot.ubc.ca": "Past international conference microsite with registration and venue pages",
  "dchp.arts.ubc.ca":
    "Dictionary of Canadianisms on Historical Principles; a reference work published by UBC but not about UBC.",
  "dictionaries.arts.ubc.ca": "Moved-page stub; the project now lives at rel-lex.arts.ubc.ca",
  "digitalsalon.arts.ubc.ca": "Stale 2016 event-series page with one poster download",
  "digitalu.magic.ubc.ca": "Stale 2013 app-idea contest page",
  "disa.air.arts.ubc.ca": "Homepage is a bot-block captcha page with no UBC content.",
  "dunn.psych.ubc.ca": "One professor's personal homepage and book promotion",
  "econ.air.arts.ubc.ca": "Vancouver School of Economics intranet; the page is only a CWL login prompt.",
  "ed.obgyn.ubc.ca": "Sign-in portal for an education database, no public content",
  "edudata.educ.ubc.ca": "Software service whose UBC research agreement work ended in 2018",
  "eecaucus.educ.ubc.ca": "Stale 2010 blog for a small caucus, no current UBC information",
  "efs.edst.educ.ubc.ca": "Obsolete 2019 program page that points to an external personal site",
  "ehealth.med.ubc.ca": "Moved-page stub that sends visitors to a new website",
  "elearning.globalhealth.med.ubc.ca": "Sign-in gate for a course platform, no public content",
  "engl.air.arts.ubc.ca": "English department intranet; body is a login prompt and two internal menu links.",
  "enunciate.arts.ubc.ca":
    "Interactive IPA chart and speech-sound reference; a published reference work, not UBC information.",
  "erminej.msl.ubc.ca": "Download page for a gene-set analysis software tool, not UBC information.",
  "eslingerland.arts.ubc.ca": "Personal homepage of one professor with biography and research interests.",
  "etpj.allard.ubc.ca": "Single conference microsite for a 2026 trusts and pensions event.",
  "faculty-staff.educ.ubc.ca":
    "Internal Faculty of Education staff portal of policies and newsletters, not program or research information.",
  "faculty-staff.grad.ubc.ca": "Graduate Studies intranet gated by CWL; the described resources need the login.",
  "faculty.pensions.ubc.ca":
    "Faculty pension plan member benefits site; not UBC course, program or research information.",
  "facultywomensclub.ubc.ca":
    "Social club for faculty women and partners; not UBC course, program or research content.",
  "fadg.irshdc.ubc.ca":
    "Archive of a closed Aboriginal Healing Foundation hosted at UBC; not UBC Vancouver information.",
  "fhis.ubc.ca": "Site is a maintenance notice, and its only stored page is a security block page.",
  "fib.phas.ubc.ca": "Single past student conference microsite, not UBC information",
  "fifty.linguistics.ubc.ca": "Past 2019 anniversary event page only",
  "finance.air.arts.ubc.ca": "Arts finance intranet; the page is a welcome line and a CWL login prompt.",
  "finance.arts.ubc.ca":
    "Internal Faculty of Arts finance group mission page; not course, program or research information.",
  "focusonpeople.ubc.ca":
    "UBC human-resources strategy framework for staff; not course, program or research information.",
  "frackman.arts.ubc.ca": "One professor's personal homepage and bio",
  "frederiknoack.landfood.ubc.ca": "One professor's personal homepage: name, title and contact only.",
  "friedrichs.arts.ubc.ca": "Personal teaching and research website of one emeritus professor.",
  "fromstonetoscreen.amne.ubc.ca": "Placeholder page: site still under construction, no content.",
  "fundingcalls.strategicplan.ubc.ca":
    "List of internal strategic-plan funding calls; an administration page, not UBC information.",
  "futurespeakers.arts.ubc.ca": "Single speaker-series microsite; not a lasting UBC program or research record.",
  "fvicertificate.arts.ubc.ca": "Unpopulated template site with sample posts and no certificate program content.",
  "fyesymposium.ubc.ca": "Stale symposium microsite for a past teaching event.",
  "fyip.air.arts.ubc.ca": "First Year and Interdisciplinary Programs intranet; only a CWL login prompt.",
  "gcc.sites.olt.ubc.ca": "Stale 2012 project blog about a past workshop series.",
  "gdc.forestry.ubc.ca": "Genetic Data Centre service page: hours, fees and lab rules only.",
  "geog.air.arts.ubc.ca": "Geography department intranet; body is a login prompt with a menu of internal pages.",
  "geomechanics.civil.ubc.ca": "One professor's publication list, not department information.",
  "ghrp.ubc.ca": "Empty page: no posts matched the query.",
  "give.ubc.ca": "Fundraising campaign page: donation appeals, not UBC information.",
  "giving.med.ubc.ca": "Faculty of Medicine fundraising appeal with donor totals.",
  "globalhistoryanticolonialthought.ubc.ca":
    "Catalogue of books and articles on global history; a publication list, not UBC information.",
  "globalip.allard.ubc.ca": "Microsite for a past 2023 conference, not ongoing UBC information",
  "gotrack.msl.ubc.ca": "Gene Ontology tracking database tool, no UBC information",
  "grsj.air.arts.ubc.ca": "Institute for Social Justice intranet; content sits behind a CWL login gate.",
  "gsc.landfood.ubc.ca": "Single annual student conference event site, not ongoing information",
  "h5p.open.ubc.ca": "Documentation for an interactive content software tool, not UBC information",
  "habitat.scarp.ubc.ca":
    "Digital archive of UN Habitat conference documents; not UBC course, program or research information.",
  "headsdirectors.air.arts.ubc.ca": "Captcha wall on an internal Arts administration portal; no public UBC content.",
  "healclimatechange.ubc.ca": "Retired research cluster site; only a notice that the site is gone.",
  "healthsafety.air.arts.ubc.ca": "Captcha wall on an internal Arts administration portal; no public UBC content.",
  "hecc.ubc.ca": "Unfinished placeholder page with a single placeholder link.",
  "hiddencosts.ubc.ca": "Retired research cluster site; only a notice that the site is gone.",
  "hist.air.arts.ubc.ca": "Only a CAPTCHA bot-wall page; no public UBC content was collected.",
  "hiw.open.ubc.ca": "Wikipedia editing campaign microsite; no UBC course, program or research content.",
  "hr.air.arts.ubc.ca": "Only a CAPTCHA bot-wall page; no public UBC content was collected.",
  "hub.forestrycoop.ubc.ca": "Forestry Co-op portal that opens only to a student login screen.",
  "iamvoting.arts.ubc.ca": "Stale 2019 election campaign page with a video only.",
  "iarc2020.med.ubc.ca": "Page for a cancelled 2020 conference, no ongoing information.",
  "icasp12.ubc.ca": "Microsite for a 2015 conference that already took place.",
  "icis.air.arts.ubc.ca": "CIS intranet; only a login prompt and two internal tool links.",
  "ictctvancouver2018.civil.ubc.ca": "Microsite for a 2018 road-safety workshop already held.",
  "iii.lsi.ubc.ca": "Stale 2012-2013 immunology outreach blog, no current information.",
  "ilj.allard.ubc.ca": "Inactive UBC law journal archive; published articles, not UBC information.",
  "indigenous.researchethics.ubc.ca":
    "Catalogue of publication records and reading lists; a bibliography, not UBC prose.",
  "interprofessional.ubc.ca": "Defunct unit; homepage is only a closure notice",
  "iop.educ.ubc.ca": "Past conference microsite postponed to 2022",
  "irp.ubc.ca": "Retired program notice only; no courses, research or reports",
  "isit.air.arts.ubc.ca": "Arts ISIT knowledge base; the page is only a CWL login prompt.",
  "it.msl.ubc.ca": "Internal IT portal for lab members with one onboarding notice",
  "jbmurray.arts.ubc.ca": "One professor's personal homepage and blog",
  "jemi.microbiology.ubc.ca":
    "Undergraduate research journal publishing microbiology papers; a publication, not UBC information.",
  "jennifer-douglas.arts.ubc.ca": "One professor's personal profile and research statement",
  "jonathanlgraves.arts.ubc.ca": "One professor's personal site about his teaching and courses",
  "jps.arts.ubc.ca": "Student-run Journal of Political Studies; not UBC course, program or research information.",
  "jrnl.air.arts.ubc.ca": "Login-only internal resource portal; every page needs a CWL sign-in.",
  "lais.air.arts.ubc.ca": "iSchool internal intranet; most pages need a CWL login.",
  "launchpad-2022.phas.ubc.ca": "Superseded 2022 program page that points to the 2026 site",
  "lingpapers.sites.olt.ubc.ca": "Archive of ICSNL conference volumes and papers published by UBCWPL; published works.",
  "loonlake.ubc.ca": "Commercial retreat centre venue for corporate and group bookings.",
  "lshin.arts.ubc.ca": "One professor's personal academic biography page.",
  "lss.lsi.ubc.ca": "Single conference microsite for the Life Sciences Symposium.",
  "ltac.ubc.ca": "Abandoned 2012 blog with no current UBC programme information.",
  "mageed.arts.ubc.ca": "One professor's personal homepage about his own research.",
  "markturin.arts.ubc.ca": "One professor's personal homepage and biography.",
  "matsuuchi.lsi.ubc.ca": "One professor's personal profile page.",
  "menzies.arts.ubc.ca": "One professor's personal biography and CV site.",
  "mer.ubc.ca": "Stale placeholder blog with default theme text, no UBC content.",
  "metanet.arts.ubc.ca": "Metaphor repository and detection tool; a data utility with no explanatory UBC content.",
  "methodsxix.ubc.ca": "Single conference microsite, not UBC program or research pages.",
  "mithraism.cnrs.ubc.ca": "Past 2017 conference microsite, not UBC program or research pages.",
  "montoya.econ.ubc.ca": "One professor's personal page with a 2001 auction applet.",
  "mud.sala.ubc.ca": "Photo blog: homepage is a single 2013 image post with no UBC content.",
  "murc.ubc.ca": "Stale 2014 undergraduate research conference page",
  "musc.air.arts.ubc.ca": "School of Music internal student portal; content sits behind CWL login.",
  "musicresearchcluster.ubc.ca":
    "Homepage carries placeholder text about a cat, not UBC program or research information.",
  "naisa2017.arts.ubc.ca": "Past 2017 Indigenous studies conference site",
  "nathannunn.arts.ubc.ca": "One professor's personal homepage and CV",
  "naus.lsi.ubc.ca": "One professor's profile page with contact details",
  "neffe.forestry.ubc.ca": "Past 2018 conference microsite",
  "nepathya.arts.ubc.ca": "Past May 2024 performance and workshop series",
  "neurocontest.med.ubc.ca": "Student brain-art contest page, no program or research information",
  "neuroimmunology.med.ubc.ca": "Moved-page stub; content is now on a non-UBC domain",
  "nickelvii.engineering.ubc.ca": "Microsite for a 2022 engineering leadership conference",
  "nisha-malhotra.arts.ubc.ca": "One researcher's personal profile page",
  "norenzayan.psych.ubc.ca": "One professor's personal homepage",
  "nunavutsocialhistory.arts.ubc.ca": "Database of document abstracts, not UBC information prose",
  "nwbs.sbme.ubc.ca": "Microsite for the 2025 biomechanics symposium",
  "oceanlaw.ubc.ca": "Research cluster page that says it is under construction",
  "oer.open.ubc.ca": "Repository of open textbooks and dictionaries published by UBC; not UBC program information.",
  "oerhealthsocialwork.arts.ubc.ca":
    "Publishes student open-education literature reviews; a publication collection, not UBC information.",
  "ojs.library.ubc.ca":
    "Hosts third-party open-access scholarly journals; not UBC course, program or research information.",
  "omeka.irshdc.ubc.ca": "Digital archive of project artworks and media; not UBC program or research information.",
  "openhouse.phas.ubc.ca": "Single 2024 graduate open-house microsite for admitted students.",
  "orice.air.arts.ubc.ca": "Internal arts administration intranet with staff-only resources.",
  "pacificaffairs.ubc.ca": "Scholarly journal on Asia-Pacific affairs published at UBC; its content is not about UBC.",
  "pathology-payment.med.ubc.ca": "One-line payment and sign-up portal for a single conference day.",
  "pduff.lled.educ.ubc.ca": "Personal profile page for one professor: bio, awards and contact only.",
  "pfc.med.ubc.ca": "Microsite for one past workshop, with no UBC course, program or research overview.",
  "phh.air.arts.ubc.ca": "Public Humanities Hub internal site; login required, no public content.",
  "physics.lo.open.ubc.ca": "Placeholder page that says the site is under construction.",
  "pnwllpress.arts.ubc.ca":
    "Webstore selling PNWLL Press linguistics volumes; a publication store, not UBC information.",
  "poli.air.arts.ubc.ca": "Political Science intranet of policies and staff forms behind login.",
  "prhc.med.ubc.ca": "Discontinued graduate certificate program that accepts no applications.",
  "proftalk.ubc.ca": "Personal podcast page with literary interviews, not UBC information.",
  "prokan.housing.ubc.ca": "UBC Okanagan residence resource, not UBC Vancouver content.",
  "promisingpractices.research.educ.ubc.ca": "Old newsletter site that moved to an external non-UBC address.",
  "przestrzenie.arts.ubc.ca": "Single-project call for papers and submission form, not a program site.",
  "psyc.air.arts.ubc.ca": "Psychology department intranet; administrative pages need CWL login.",
  "quinn.psych.ubc.ca": "Memorial lecture series event microsite; no UBC course, program or research content.",
  "rainfall-runoff.eoas.ubc.ca": "Interactive map application for catchment predictions, a data tool",
  "rasa.arts.ubc.ca": "Closed 2024 conference microsite for a past event",
  "rc.ubc.ca": "UBC Okanagan research computing service, not Vancouver",
  "relsciresources.arts.ubc.ca": "Self-declared unfinished placeholder site, not settled UBC content.",
  "researchday.engineering.ubc.ca": "Single one-day departmental event page, not ongoing UBC information.",
  "residentresearch.obgyn.ubc.ca": "Bare project database table interface, no prose about UBC.",
  "resources.connect.ubc.ca": "Stale 2012 blog for the retired Connect learning platform.",
  "respect.ubc.ca": "Student-run digital magazine on EDI; a publication rather than UBC program information.",
  "reuseit.ubc.ca": "Internal staff equipment-exchange portal; not UBC course, program or research information.",
  "rich-jcs.eoas.ubc.ca": "International seawater-properties committee site; a reference resource not about UBC.",
  "richardson.forestry.ubc.ca": "One professor's personal homepage with CV and contact details.",
  "sampoczatek.arts.ubc.ca": "2016 Warsaw conference microsite, not UBC Vancouver information.",
  "sciencespo.air.arts.ubc.ca": "Internal CWL-gated site with no public content.",
  "sciguidelines.ubc.ca": "Published physical-activity guidelines from an international group; not UBC information.",
  "scq.ubc.ca": "Science Creative Quarterly, a science-writing magazine published at UBC but not about UBC.",
  "shneiderman.arts.ubc.ca": "One professor's personal biography page.",
  "simardlab.forestry.ubc.ca": "Single professor profile page, not a lab site with content.",
  "slaresearchcluster.fhis.ubc.ca": "Unedited WordPress placeholder site with default text.",
  "slc.ubc.ca": "Stale 2014 Student Leadership Conference page, an event microsite.",
  "slowfashion.ubc.ca":
    "Slow-fashion newsletter archive; a publication, not UBC course, program or research information.",
  "soci.air.arts.ubc.ca": "Sociology department intranet for forms and calendars behind login.",
  "soggy.zoology.ubc.ca": "Marine data archive service, not prose about UBC.",
  "sowk.air.arts.ubc.ca":
    "Internal School of Social Work staff portal behind a CWL login, not public course or research content.",
  "sppga.air.arts.ubc.ca":
    "Internal SPPGA administration portal behind a CWL login, no public program or research content.",
  "ssaww-pacific-northwest-reading-group.arts.ubc.ca":
    "Stale 2017 workshop microsite for a one-time literary reading group.",
  "staff.pensions.ubc.ca": "Staff pension plan administration pages; not UBC course, program or research information.",
  "statspace.elearning.ubc.ca": "Repository of shared open statistics teaching resources; an OER collection.",
  "status.it.ubc.ca": "Transient IT service-status feed of maintenance incidents, with no enduring UBC information.",
  "stem2021.ubc.ca": "Completed 2021 conference microsite that points to a later event abroad.",
  "strategicplan.library.ubc.ca": "Empty strategic-plan news page that returns no results; no UBC content.",
  "sudip.ece.ubc.ca": "One professor's contact card only, no course, program or research content.",
  "sumeetgulati.landfood.ubc.ca": "A single professor's personal site with bio, blog and links to her lab.",
  "sunkwok.eoas.ubc.ca": "One professor's personal biography and CV, no UBC program or research prose.",
  "support.library.ubc.ca": "Library fundraising and donation appeal, not UBC course, program or research info.",
  "swindale.ecc.ubc.ca": "One professor's personal homepage about himself, his lab, music and courses.",
  "tanner.chem.ubc.ca": "Default Hello World Slider placeholder post with no UBC content.",
  "tcp.goglobal.ubc.ca": "Transactional Go Global transfer-credit portal, not informational prose.",
  "tek.forestry.ubc.ca": "Report on one 2019 three-day meeting; no ongoing UBC program or research.",
  "telestudios.ubc.ca": "Unedited default blog placeholder with the first post still present.",
  "terje.civil.ubc.ca": "One professor's personal page about his career, book and lecture notes.",
  "timeandplace.ubc.ca": "UBC-published digital history timeline about Canada; a teaching publication not about UBC.",
  "tonyfarrell.landfood.ubc.ca": "One professor's personal page with his background and affiliations.",
  "topfind.clip.msl.ubc.ca": "Protein knowledgebase and analysis tool, not UBC Vancouver information.",
  "trailsix.geog.ubc.ca": "Homepage holds only a news-ticker placeholder; no UBC content.",
  "trek.sites.olt.ubc.ca": "Stale 2013 cycling-event blog with old posts about Bike to Work Week.",
  "ubcmj.med.ubc.ca": "UBC Medical Journal, a student-run scholarly publication; not UBC program information.",
  "ubcujp.psych.ubc.ca":
    "Undergraduate Journal of Psychology, a journal of published papers; not UBC program information.",
  "ucare.food.ubc.ca": "Online bakery shop selling gift boxes and cakes, not UBC information.",
  "uccs.arts.ubc.ca":
    "Microsite for one undergraduate conference and its call for papers; no lasting UBC program content.",
  "unclaimedtuitioncredit.ubc.ca": "Public lookup form for unclaimed funds, no UBC programs or research.",
  "undergrad.radiology.med.ubc.ca": "Moved-page stub that only points to an off-site address.",
  "undergraduatescholarships.ubc.ca":
    "Scholarship application portal with privacy notice only, no lasting information.",
  "unhabitat50.ubc.ca": "Single 2026 symposium microsite; programme and registration only.",
  "uniforum.ubc.ca": "Homepage redirects to vpfo.ubc.ca, whose content is already collected under that host.",
  "unitedway.ubc.ca": "Charity fundraising campaign page with donate and volunteer appeals.",
  "unpredictable-conf-2021.sites.olt.ubc.ca":
    "Completed 2021 digital conference microsite, no current UBC information.",
  "vancouverlab.scarp.ubc.ca": "Stale 2018 two-week workshop announcement with no current content.",
  "videogamelaw.allard.ubc.ca": "Professor's blog on video game law worldwide; a publication not about UBC.",
  "vitality.med.ubc.ca": "Unfilled Faculty of Medicine template shell from 2018 with no centre content.",
  "web.arts.ubc.ca": "Placeholder maintenance notice with no site content.",
  "web04.hli.ubc.ca": "Event photo gallery of a lab barbecue and Halloween, no UBC information.",
  "west-conference.ubc.ca": "Stale 2017 conference page that now shows a single image.",
  "wfrt.eoas.ubc.ca": "Weather forecast product service page, which the corpus excludes.",
  "whitlockschluter.zoology.ubc.ca":
    "Companion resource site for a statistics textbook, not UBC course, program or research information.",
  "wildandimmersive.ubc.ca": "Children's forest-school camp program in Maple Ridge, not UBC Vancouver information.",
  "wildfire-symposium.forestry.ubc.ca": "Single 2024 symposium microsite that has already taken place.",
  "woodsurfsci.forestry.ubc.ca": "Placeholder page that only says the website is being rebuilt.",
  "wosc.osot.ubc.ca": "Past 2022 conference microsite with no current UBC information.",
  "wwest.mech.ubc.ca": "Archive notice that points to another site; no content of its own.",
  "www.anxietylab.educ.ubc.ca": "Unfilled WordPress theme placeholder, no lab content.",
  "www.careerframework.ubc.ca":
    "Internal IT staff career-development framework; not UBC course, program or research information.",
  "www.cecilgreenpark.ubc.ca": "Wedding and event venue hire, no UBC teaching or research.",
  "www.cms.ubc.ca": "WordPress hosting service sign-in, not UBC information.",
  "www.directory.ubc.ca": "Bare staff and faculty directory lookup interface, not prose.",
  "www.facultyassociation.ubc.ca":
    "Faculty association site of labour relations and member services; not UBC academic information.",
  "www.fibrelab.ubc.ca": "Password-protected portal for group members; no public information.",
  "www.futureofpublichousing.scarp.ubc.ca":
    "Microsite for a 2015 public-housing dialogue; not current UBC program or research information.",
  "www.iced17.mech.ubc.ca": "2017 conference microsite for an event that ended years ago.",
  "www.interprofessional.ubc.ca": "Unit closed in 2021; the page is only a closure notice.",
  "www.johnrobinson.ires.ubc.ca": "One professor's personal career narrative page.",
  "www.magic.ubc.ca": "MAGIC centre is closed; the page only tells visitors to leave.",
  "www.maps.ubc.ca": "Interactive campus map application, not readable prose.",
  "www.nwbs.mech.ubc.ca": "2016 Northwest Biomechanics Symposium microsite.",
  "www.pda.ubc.ca":
    "UBC Postdoctoral Association welcome and notice pages; not UBC course, program or research information.",
  "www.rise.ubc.ca": "Online research administration tool, not UBC information prose",
  "www.terry.ubc.ca": "Closed 2006-2016 project; homepage is a farewell notice",
  "www.upass.ubc.ca": "Serves the same planning pages as www.transportation.ubc.ca; duplicate host.",
  "www2.lsi.ubc.ca": "Login page for a lab web tool, no UBC information",
  "xmastrees.forestry.ubc.ca": "Stale Christmas tree sales page with no UBC information",
  "yip.lsi.ubc.ca": "Moved-page stub pointing to an external Wix site",
};

export type HostZeroReason =
  "defunct" | "duplicate" | "non-vancouver" | "non-ubc" | "restricted" | "no-content" | "off-topic";

export interface HostZeroExplanation {
  reason: HostZeroReason;
  evidence: string;
  detail: string;
  canonical?: string;
  dropped?: boolean;
}

const OWNER_REJECTED: Readonly<Record<string, string>> = {
  "democracy.network.arts.ubc.ca": "The owner excludes this hostname; robots.txt also disallows all crawlers.",
  "med-fom-spph-internal.sites.olt.ubc.ca":
    "The owner excludes this hostname; the homepage returns HTTP 404 and robots.txt disallows all crawlers.",
};

const DNS_DEAD: readonly string[] = [
  "aquatics.ubc.ca",
  "birdcoop.ubc.ca",
  "chaplains.students.ubc.ca",
  "esm.ubc.ca",
  "fairs.ubc.ca",
  "membrane.civil.ubc.ca",
  "peerprograms.ubc.ca",
  "scieng.library.ubc.ca",
  "utown.ubc.ca",
  "wcilcos.library.ubc.ca",
  "www.careers.ubc.ca",
  "www.cellbiology.ubc.ca",
  "www.tec.ubc.ca",
  "www.thepoint.ubc.ca",
];

const DEAD_ALIASES: readonly string[] = [
  "www.english.ubc.ca",
  "www.fhis.ubc.ca",
  "www.grsj.arts.ubc.ca",
  "www.history.ubc.ca",
  "www.ies.ubc.ca",
  "www.soci.ubc.ca",
];

const HTTP_FAILED: readonly string[] = [
  "www.bookstore.ubc.ca",
  "www.clip.ubc.ca",
  "www.cmpe.ubc.ca",
  "www.crpd.ubc.ca",
  "www.digitalchannels.ubc.ca",
  "www.econ.ubc.ca",
  "www.governmentrelations.ubc.ca",
  "www.projectservices.ubc.ca",
  "www.publicaffairs.ubc.ca",
  "www.soeh.ubc.ca",
  "www.vpacademic.ubc.ca",
  "www.vpstudents.ubc.ca",
  "terreweb.ubc.ca",
  "www.pwias.ubc.ca",
];

const CMS_FORMS: readonly string[] = [
  "athletics.ubc.ca",
  "eplt.educ.ubc.ca",
  "globalhealth.pediatrics.ubc.ca",
  "www.rec.ubc.ca",
];

const GONE: readonly string[] = ["kus.ubc.ca", "read.chcm.ubc.ca", "studentdirectedseminars.ubc.ca"];
const MISSING: readonly string[] = ["www.my.science.ubc.ca"];

const DUPLICATES: Record<string, string> = {
  "www.cogsys.ubc.ca": "cogsys.ubc.ca",
  "www.cste.educ.ubc.ca": "cste.educ.ubc.ca",
  "www.democracy.arts.ubc.ca": "democracy.arts.ubc.ca",
  "cr.med.ubc.ca": "mdprogram.med.ubc.ca",
  "enterpriseriskassurance.ubc.ca": "era.ubc.ca",
  "hkinstudents.ubc.ca": "kin.educ.ubc.ca",
  "rms.ubc.ca": "srs.ubc.ca",
  "www.ires.ubc.ca": "ires.ubc.ca",
  "www.radiology.ubc.ca": "radiology.med.ubc.ca",
  "barber.library.ubc.ca": "maa.library.ubc.ca",
  "entrepreneurship.ubc.ca": "innovation.ubc.ca",
  "faculty-staff.ubc.ca": "ubctoday.ubc.ca",
  "kin.ubc.ca": "kin.educ.ubc.ca",
  "security.ubc.ca": "communitysafety.ubc.ca",
  "urology.ubc.ca": "urology.med.ubc.ca",
  "wine.landfood.ubc.ca": "wine.ubc.ca",
  "www.cellphys.ubc.ca": "cps.med.ubc.ca",
  "www.derm.ubc.ca": "derm.med.ubc.ca",
  "www.ophthalmology.ubc.ca": "ophthalmology.med.ubc.ca",
  "www.medicine.ubc.ca": "medicine.med.ubc.ca",
  "www.orthosurgery.ubc.ca": "orthopaedics.med.ubc.ca",
  "www.uilo.ubc.ca": "innovation.ubc.ca",
  "www.vpcommunications.ubc.ca": "externalrelations.ubc.ca",
  "www.treasury.ubc.ca": "finance.ubc.ca",
  "sbme.ubc.ca": "bme.ubc.ca",
  "www.housing.ubc.ca": "vancouver.housing.ubc.ca",
  "journalism.ubc.ca": "jwam.ubc.ca",
};

/** Registered hosts that redirect to the canonical host holding their content. */
const REDIRECTED: Record<string, string> = {
  "coaching.hr.ubc.ca": "hr.ubc.ca",
  "distancelearning.ubc.ca": "students.ubc.ca",
  "facilities.lsi.ubc.ca": "lsi.ubc.ca",
  "hss.library.ubc.ca": "koerner.library.ubc.ca",
  "ies.ubc.ca": "ces.ubc.ca",
  "pcpe.health.ubc.ca": "health.ubc.ca",
  "soci.ubc.ca": "sociology.ubc.ca",
  "talent.hr.ubc.ca": "hr.ubc.ca",
  "tbc.health.ubc.ca": "health.ubc.ca",
  "www.brc.ubc.ca": "bme.ubc.ca",
  "www.cmdr.ubc.ca": "cmdr.ubc.ca",
  "www.greencollege.ubc.ca": "greencollege.ubc.ca",
  "www.hr.ubc.ca": "hr.ubc.ca",
  "www.mel.ubc.ca": "mhlp.ubc.ca",
  "www.microbiology.ubc.ca": "mbim.ubc.ca",
  "www.ors.ubc.ca": "ors.ubc.ca",
  "www.physics.ubc.ca": "phas.ubc.ca",
  "www.research.ubc.ca": "research.ubc.ca",
  "www.science.ubc.ca": "science.ubc.ca",
  "www.sciencecoop.ubc.ca": "sciencecoop.ubc.ca",
  "www.sustain.ubc.ca": "sustain.ubc.ca",
  "www.zoology.ubc.ca": "zoology.ubc.ca",
};

const retained = (
  reason: HostZeroReason,
  detail: string,
  host: string,
  evidence = `https://${host}/`,
): HostZeroExplanation => ({ reason, evidence, detail });

const dropped = (reason: HostZeroReason, detail: string, host: string): HostZeroExplanation => ({
  reason,
  evidence: `https://${host}/`,
  detail,
  dropped: true,
});

const RENDERED_SHELL: Readonly<Record<string, string>> = {
  "capico.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "cirs.conference.sustain.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "clp.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "sbsp.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "ubcsuppliers.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "vancouver2014.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "ghon.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "www.egesta.ubc.ca": "The page is a script shell; rendering redirects to the CWL single sign-on.",
  "einsights.ogpr.educ.ubc.ca": "The page renders only script counters and volume labels; no article text.",
};

function build(): Record<string, HostZeroExplanation> {
  const entries: Record<string, HostZeroExplanation> = {};
  for (const [host, detail] of Object.entries(OFF_TOPIC_HOSTS)) entries[host] = retained("off-topic", detail, host);
  for (const [host, detail] of Object.entries(RENDERED_SHELL)) entries[host] = retained("restricted", detail, host);
  for (const host of ["cshc.ubc.ca", "www.cshc.ubc.ca"])
    entries[host] = retained("no-content", "The crawl found one page without an article container.", host);
  for (const [host, detail] of Object.entries(OWNER_REJECTED))
    entries[host] = retained("restricted", detail, host, `https://${host}/robots.txt`);
  for (const host of DNS_DEAD)
    entries[host] = dropped("defunct", "DNS does not resolve; the host no longer serves a website.", host);
  for (const host of DEAD_ALIASES)
    entries[host] = dropped(
      "defunct",
      "The www alias no longer resolves; its canonical host carries the content.",
      host,
    );
  for (const host of HTTP_FAILED)
    entries[host] = dropped("defunct", "The host resolves but TLS/HTTP connections fail; no site is reachable.", host);
  for (const host of CMS_FORMS)
    entries[host] = dropped(
      "defunct",
      "The host redirects to the UBC CMS website-request form; no public site remains.",
      host,
    );
  for (const host of GONE)
    entries[host] = dropped("defunct", "The site returns HTTP 410 and states it is no longer available.", host);
  for (const host of MISSING)
    entries[host] = dropped("defunct", "The site returns no content; no public site remains.", host);
  for (const [host, canonical] of Object.entries(DUPLICATES))
    entries[host] = {
      reason: "duplicate",
      evidence: `https://${canonical}/`,
      detail: "Content is collected under the canonical host.",
      canonical,
      dropped: true,
    };
  for (const [host, canonical] of Object.entries(REDIRECTED))
    entries[host] = {
      reason: "duplicate",
      evidence: `https://${canonical}/`,
      detail: "The host redirects to the canonical host; content is collected there.",
      canonical,
    };
  entries["www.brain.ubc.ca"] = dropped(
    "non-ubc",
    "The site redirects to the non-UBC domain centreforbrainhealth.ca; no UBC-hosted prose remains.",
    "www.brain.ubc.ca",
  );
  entries["givingday.ubc.ca"] = retained(
    "non-vancouver",
    "The campaign page includes an Okanagan funds section; collecting it would admit non-Vancouver content.",
    "givingday.ubc.ca",
  );
  entries["dtesresearchaccess.ubc.ca"] = retained(
    "no-content",
    "The portal's pages carry text but no recognizable article container, so no prose is collected.",
    "dtesresearchaccess.ubc.ca",
  );
  entries["yuluo.psych.ubc.ca"] = retained(
    "no-content",
    "The site is a single profile page; discovery finds no article inventory to collect.",
    "yuluo.psych.ubc.ca",
  );
  entries["lithoprobe.eos.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "lithoprobe.eos.ubc.ca",
  );
  entries["odic.psych.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "odic.psych.ubc.ca",
  );
  entries["biomems.ece.ubc.ca"] = retained(
    "no-content",
    "Discovery finds only excluded pages: navigation, publication lists and file links, with no article container.",
    "biomems.ece.ubc.ca",
  );
  entries["cirrus.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "cirrus.ece.ubc.ca",
  );
  entries["datacom.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "datacom.ece.ubc.ca",
  );
  entries["alecb.psych.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "alecb.psych.ubc.ca",
  );
  entries["atsc.eoas.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "atsc.eoas.ubc.ca",
  );
  entries["i2sim.ece.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "i2sim.ece.ubc.ca",
  );
  entries["hai.cs.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "hai.cs.ubc.ca",
  );
  entries["heiltsuk.arts.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "heiltsuk.arts.ubc.ca",
  );
  entries["hilllab.chbe.ubc.ca"] = retained(
    "no-content",
    "The sitemap lists seven URLs and none carries an article container.",
    "hilllab.chbe.ubc.ca",
  );
  entries["nano.ece.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "nano.ece.ubc.ca",
  );
  entries["vision.cs.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "vision.cs.ubc.ca",
  );
  entries["riversinlet.eos.ubc.ca"] = retained(
    "no-content",
    "The server returns a page with no readable text, before and after rendering.",
    "riversinlet.eos.ubc.ca",
  );
  entries["nlp.cs.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "nlp.cs.ubc.ca",
  );
  entries["ipl.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "ipl.ece.ubc.ca",
  );
  entries["rsl.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "rsl.ece.ubc.ca",
  );
  entries["power.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "power.ece.ubc.ca",
  );
  entries["asda.stat.ubc.ca"] = retained(
    "no-content",
    "The homepage and its only discovered page carry no article container.",
    "asda.stat.ubc.ca",
  );
  entries["atlas-sonore.fhis.ubc.ca"] = retained(
    "no-content",
    "The homepage and its only discovered page carry no article container.",
    "atlas-sonore.fhis.ubc.ca",
  );
  entries["mosquitolab.zoology.ubc.ca"] = retained(
    "no-content",
    "Discovery finds 75 URLs; every page is outside article scope and none carries an article container.",
    "mosquitolab.zoology.ubc.ca",
  );
  entries["matdev.ece.ubc.ca"] = retained(
    "no-content",
    "The homepage carries text but no article container, and discovery finds no article inventory.",
    "matdev.ece.ubc.ca",
  );
  entries["sar.ece.ubc.ca"] = retained(
    "no-content",
    "The legacy single-page site links images and a bibliography but carries no article container.",
    "sar.ece.ubc.ca",
  );
  entries["seal.ece.ubc.ca"] = retained(
    "no-content",
    "The site is a single landing page with no article container and no article inventory.",
    "seal.ece.ubc.ca",
  );
  entries["ocelia.arts.ubc.ca"] = retained(
    "no-content",
    "The rendered homepage is the only discovered page and carries no article text.",
    "ocelia.arts.ubc.ca",
  );
  entries["www.cairs.ubc.ca"] = retained(
    "no-content",
    "The homepage and its only discovered page carry no article container.",
    "www.cairs.ubc.ca",
  );
  entries["www.viscoglab.psych.ubc.ca"] = retained(
    "no-content",
    "The rendered homepage is the only discovered page and carries no article container.",
    "www.viscoglab.psych.ubc.ca",
  );
  entries["goal.kin.educ.ubc.ca"] = retained(
    "restricted",
    "The site answers HTTP 403 to plain requests and to rendering, so no public page is reachable.",
    "goal.kin.educ.ubc.ca",
    "https://goal.kin.educ.ubc.ca/",
  );
  entries["vanvr.med.ubc.ca"] = retained(
    "restricted",
    "The site answers HTTP 403 to plain requests and to rendering, so no public page is reachable.",
    "vanvr.med.ubc.ca",
    "https://vanvr.med.ubc.ca/",
  );
  entries["3dmetabolism.eml.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "3dmetabolism.eml.ubc.ca",
    "https://3dmetabolism.eml.ubc.ca/robots.txt",
  );
  entries["biospace.elearning.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "biospace.elearning.ubc.ca",
    "https://biospace.elearning.ubc.ca/robots.txt",
  );
  entries["bluesky4.eos.ubc.ca"] = retained(
    "no-content",
    "Discovery finds one URL and it carries no article container.",
    "bluesky4.eos.ubc.ca",
  );
  entries["phytoplankton.eoas.ubc.ca"] = retained(
    "no-content",
    "Discovery finds one URL and it carries no article container.",
    "phytoplankton.eoas.ubc.ca",
  );
  entries["cphsp.hivnet.ubc.ca"] = retained(
    "no-content",
    "Single surveillance status page; the archived host holds no article prose.",
    "cphsp.hivnet.ubc.ca",
  );
  entries["stork.hivnet.ubc.ca"] = retained(
    "no-content",
    "Rendered page is a sequence database front end without article prose.",
    "stork.hivnet.ubc.ca",
  );
  entries["tbirds.givingday.ubc.ca"] = retained(
    "no-content",
    "Single-page giving-day campaign loader; the archived page holds no article prose.",
    "tbirds.givingday.ubc.ca",
  );
  entries["hnelson.forestry.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "hnelson.forestry.ubc.ca",
    "https://hnelson.forestry.ubc.ca/robots.txt",
  );
  entries["precepting101.familymed.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "precepting101.familymed.ubc.ca",
    "https://precepting101.familymed.ubc.ca/robots.txt",
  );
  entries["qescholars.forestry.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "qescholars.forestry.ubc.ca",
    "https://qescholars.forestry.ubc.ca/robots.txt",
  );
  entries["equitymatters.ubc.ca"] = retained(
    "restricted",
    "robots.txt disallows the homepage; the site is otherwise live.",
    "equitymatters.ubc.ca",
    "https://equitymatters.ubc.ca/robots.txt",
  );
  entries["facet.ubc.ca"] = retained(
    "no-content",
    "Discovery finds one URL and it carries no article container.",
    "facet.ubc.ca",
  );
  entries["salishsea.eos.ubc.ca"] = retained(
    "no-content",
    "Discovery inventories 1,178 URLs; every page is outside article scope and none carries an article container.",
    "salishsea.eos.ubc.ca",
  );
  entries["nt.math.ubc.ca"] = retained(
    "no-content",
    "Number Theory Group page; discovery finds one URL and it carries no article container.",
    "nt.math.ubc.ca",
  );
  entries["asme.mech.ubc.ca"] = retained(
    "no-content",
    "Student-section landing page; discovery finds one URL and it carries no article container.",
    "asme.mech.ubc.ca",
  );
  entries["aronson.phas.ubc.ca"] = retained(
    "no-content",
    "Research-group landing page; discovery finds one URL and it carries no article container.",
    "aronson.phas.ubc.ca",
  );
  entries["urbanstudio.sala.ubc.ca"] = retained(
    "no-content",
    "Studio index page; discovery finds one URL and it carries no article container.",
    "urbanstudio.sala.ubc.ca",
  );
  entries["www.sxd.sala.ubc.ca"] = retained(
    "no-content",
    "Program overview page; discovery finds one URL and it carries no article container.",
    "www.sxd.sala.ubc.ca",
  );
  entries["coherentcontrol.sites.olt.ubc.ca"] = retained(
    "no-content",
    "Research-group landing page; discovery finds one URL and it carries no article container.",
    "coherentcontrol.sites.olt.ubc.ca",
  );
  entries["jtc.sala.ubc.ca"] = retained(
    "no-content",
    "Chair landing page; discovery finds one URL and it carries no article container.",
    "jtc.sala.ubc.ca",
  );
  entries["perception.psych.ubc.ca"] = retained(
    "no-content",
    "Lab landing page; discovery finds one URL and it carries no article container.",
    "perception.psych.ubc.ca",
  );
  entries["pivot.sbme.ubc.ca"] = retained(
    "no-content",
    "Project landing page; discovery finds one URL and it carries no article container.",
    "pivot.sbme.ubc.ca",
  );
  entries["www.stratogem.ubc.ca"] = retained(
    "no-content",
    "Project landing page; discovery finds one URL and it carries no article container.",
    "www.stratogem.ubc.ca",
  );
  entries["altshuler.zoology.ubc.ca"] = retained(
    "no-content",
    "Lab landing page; discovery finds one URL and it carries no article container.",
    "altshuler.zoology.ubc.ca",
  );
  return entries;
}

export const HOST_ZERO_EXPLANATIONS: Readonly<Record<string, HostZeroExplanation>> = build();
