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

import { OFF_TOPIC_HOSTS } from "./off-topic-hosts.ts";

export type HostZeroReason =
  | "defunct"
  | "duplicate"
  | "non-vancouver"
  | "non-ubc"
  | "restricted"
  | "no-content"
  | "off-topic";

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
  "ies.ubc.ca": "ces.ubc.ca",
  "soci.ubc.ca": "sociology.ubc.ca",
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
