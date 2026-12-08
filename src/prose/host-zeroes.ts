/**
 * Recorded reasons a registered UBC Vancouver host has no prose articles.
 *
 * Every host either produces articles or appears here. A dropped host is no longer
 * registered; a retained host stays registered because its site is alive but cannot be
 * collected (robots, an access block, no prose surface) or its content is not Vancouver's.
 * Duplicate entries name the host whose source holds the same content.
 */

export type HostZeroReason = "defunct" | "duplicate" | "non-vancouver" | "non-ubc" | "restricted" | "no-content";

export interface HostZeroExplanation {
  reason: HostZeroReason;
  evidence: string;
  detail: string;
  canonical?: string;
  dropped?: boolean;
}

const ROBOTS: readonly string[] = [
  "aerl.ubc.ca",
  "capico.ubc.ca",
  "ccfi.educ.ubc.ca",
  "cirs.conference.sustain.ubc.ca",
  "cfet.ubc.ca",
  "ctbr.ubc.ca",
  "clp.ubc.ca",
  "eerf.ubc.ca",
  "greatreads.library.ubc.ca",
  "magnet.ubc.ca",
  "openscience.ubc.ca",
  "powerofaname.ubc.ca",
  "sbsp.ubc.ca",
  "teacheval.ubc.ca",
  "ubcsuppliers.ubc.ca",
  "vancouver2014.ubc.ca",
  "www.cshc.ubc.ca",
  "conferencediversity.ubc.ca",
  "inrelation.ubc.ca",
  "scoi.ubc.ca",
  "transformativememory.ubc.ca",
  "unitedway.ubc.ca",
  "ghon.ubc.ca",
  "ubcventurefunds.ubc.ca",
  "cste.educ.ubc.ca",
];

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
  "www.democracy.arts.ubc.ca": "democracy.arts.ubc.ca",
  "cr.med.ubc.ca": "mdprogram.med.ubc.ca",
  "enterpriseriskassurance.ubc.ca": "era.ubc.ca",
  "hkinstudents.ubc.ca": "kin.educ.ubc.ca",
  "rms.ubc.ca": "srs.ubc.ca",
  "www.ires.ubc.ca": "ires.ubc.ca",
  "www.radiology.ubc.ca": "radiology.med.ubc.ca",
  "barber.library.ubc.ca": "maa.library.ubc.ca",
  "entrepreneurship.ubc.ca": "innovation.ubc.ca",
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

function build(): Record<string, HostZeroExplanation> {
  const entries: Record<string, HostZeroExplanation> = {};
  for (const host of ROBOTS)
    entries[host] = retained(
      "restricted",
      "robots.txt disallows all crawlers; the site is otherwise live.",
      host,
      `https://${host}/robots.txt`,
    );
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
  entries["www.cste.educ.ubc.ca"] = dropped(
    "defunct",
    "The alias redirects to a host that disallows crawling; it serves no content of its own.",
    "www.cste.educ.ubc.ca",
  );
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
  return entries;
}

export const HOST_ZERO_EXPLANATIONS: Readonly<Record<string, HostZeroExplanation>> = build();
