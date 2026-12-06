/**
 * UBC postgraduate medical education (residency) programs.
 *
 * The PGME training-programs page links each Royal College specialty and
 * sub-specialty program. The coverage proof requires every linked program to have a
 * crawled article, so residency is enumerated per program rather than by host.
 */

export interface PgmeProgram {
  /** Program name as the PGME training-programs page publishes it. */
  name: string;
  /** Program link from the directory, normalized to https without query or fragment. */
  url: string;
  /** Committed prose article that documents the program. */
  article: string;
}

/** Directory that lists every UBC residency training program. */
export const PGME_DIRECTORY = "https://postgrad.med.ubc.ca/prospective-trainees/training-programs/";

/** Directory that lists every Area of Focused Competence fellowship. */
export const PGME_AFC_DIRECTORY = "https://postgrad.med.ubc.ca/prospective-trainees/area-of-focused-competency-afc/";

/**
 * Every unique program page linked from the directory. Radiation Oncology appears
 * twice on the page and is recorded once. The page text counts 74 specialty programs;
 * its directory links 66 pages, which are the programs this list tracks.
 */
export const PGME_PROGRAMS: readonly PgmeProgram[] = [
  {
    name: "Anesthesiology",
    url: "https://apt.med.ubc.ca/anesthesiology-residency-program/",
    article: "https://apt.med.ubc.ca/education/residents/anesthesiology-residency-program/",
  },
  {
    name: "Dermatology",
    url: "https://derm.med.ubc.ca/education/postgraduate/",
    article: "https://derm.med.ubc.ca/education/postgraduate/",
  },
  {
    name: "Emergency Medicine",
    url: "https://emergency.med.ubc.ca/education/rcpsc-emergency-medicine-residency/",
    article: "https://emresidency.med.ubc.ca/",
  },
  {
    name: "Family Medicine",
    url: "https://postgrad.familypractice.ubc.ca/",
    article: "https://postgrad.familypractice.ubc.ca/",
  },
  {
    name: "Family Medicine – Enhanced skills",
    url: "https://postgrad.familypractice.ubc.ca/enhanced-skills-program/training-programs/",
    article: "https://postgrad.familypractice.ubc.ca/enhanced-skills-program/training-programs/",
  },
  {
    name: "Medical Genetics and Genomics",
    url: "https://medgen.med.ubc.ca/clinical-genetics/residency-training/",
    article: "https://medgen.med.ubc.ca/educational-programs/clinical-genetics/residency-training/",
  },
  {
    name: "Adult Neurology",
    url: "https://neurology.med.ubc.ca/education/residency/",
    article: "https://neurology.med.ubc.ca/education/residency/",
  },
  {
    name: "Internal Medicine",
    url: "https://medicine.med.ubc.ca/education/residency-vancouver/",
    article: "https://medicine.med.ubc.ca/education/residency-vancouver/",
  },
  {
    name: "Physical Medicine & Rehabilitation",
    url: "https://physmed.med.ubc.ca/education/",
    article: "https://physmed.med.ubc.ca/education/",
  },
  {
    name: "Obstetrics & Gynecology",
    url: "https://obgyn.ubc.ca/education/residency/",
    article: "https://obgyn.ubc.ca/education/residency/",
  },
  {
    name: "Ophthalmology",
    url: "https://ophthalmology.med.ubc.ca/education/residency/",
    article: "https://ophthalmology.med.ubc.ca/education/residency-update-playground/",
  },
  {
    name: "Orthopedic Surgery",
    url: "https://orthopaedics.med.ubc.ca/education/residency/",
    article: "https://orthopaedics.med.ubc.ca/education/residency/",
  },
  {
    name: "Diagnostic and Molecular Pathology",
    url: "https://pathology.ubc.ca/pathology-residents/",
    article: "https://www.pathology.ubc.ca/pathology-residents/",
  },
  {
    name: "Pediatrics",
    url: "https://pediatrics.med.ubc.ca/education/residency-program/",
    article: "https://pediatrics.med.ubc.ca/education/residency-program/",
  },
  {
    name: "Pediatric Neurology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/neurology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/neurology/",
  },
  {
    name: "Psychiatry",
    url: "https://psychiatry.ubc.ca/education/residency-and-subspecialty-training-in-psychiatry/",
    article: "https://psychiatry.ubc.ca/education/residency-and-subspecialty-training-in-psychiatry/",
  },
  {
    name: "Public Health and Preventive Medicine",
    url: "https://spph.ubc.ca/residency-program/",
    article: "https://spph.ubc.ca/residency-program/",
  },
  {
    name: "Diagnostic Radiology",
    url: "https://postgrad.radiology.med.ubc.ca/",
    article: "https://radiology.med.ubc.ca/education/residency/diagnostic-radiology/",
  },
  {
    name: "Cardiac Surgery",
    url: "https://surgery.med.ubc.ca/education/postgraduate-education/cardiac-surgery/",
    article: "https://surgery.med.ubc.ca/education/postgraduate-education/cardiac-surgery/",
  },
  {
    name: "General Surgery",
    url: "https://surgery.med.ubc.ca/general_surgery_program/",
    article: "https://surgery.med.ubc.ca/general_surgery_program/",
  },
  {
    name: "Neurosurgery",
    url: "https://surgery.med.ubc.ca/36751-2/",
    article: "https://surgery.med.ubc.ca/36751-2/",
  },
  {
    name: "Otolaryngology – Head & Neck Surgery",
    url: "https://surgery.med.ubc.ca/education/postgraduate-education/otolaryngology-head-neck-surgery-program/",
    article: "https://surgery.med.ubc.ca/education/postgraduate-education/otolaryngology-head-neck-surgery-program/",
  },
  {
    name: "Plastic Surgery",
    url: "https://surgery.med.ubc.ca/plastic-surgery-residency-program/",
    article: "https://surgery.med.ubc.ca/plastic-surgery-residency-program/",
  },
  {
    name: "Radiation Oncology",
    url: "https://surgery.med.ubc.ca/education/postgraduate-education/radiation-oncology/",
    article: "https://surgery.med.ubc.ca/education/postgraduate-education/radiation-oncology/",
  },
  {
    name: "Vascular Surgery",
    url: "https://vascularsurgery.med.ubc.ca/",
    article: "https://vascularsurgery.med.ubc.ca/",
  },
  {
    name: "Urology",
    url: "https://urology.ubc.ca/residency-program/",
    article: "https://urology.med.ubc.ca/education/residency-program/",
  },
  {
    name: "Pain Medicine",
    url: "https://apt.med.ubc.ca/pain-medicine-residency-program/",
    article: "https://apt.med.ubc.ca/education/residents/pain-medicine-residency-program/",
  },
  {
    name: "Adult Clinical Immunology and Allergy",
    url: "https://allergy.med.ubc.ca/education-and-training/",
    article: "https://allergy.med.ubc.ca/education-and-training/",
  },
  {
    name: "Adult Endocrinology & Metabolism",
    url: "https://endocrinology.medicine.ubc.ca/education2/endocrinology-residency-program/",
    article: "https://endocrinology.medicine.ubc.ca/education2/endocrinology-residency-program/",
  },
  {
    name: "Adult Gastroenterology",
    url: "https://gastro.med.ubc.ca/education/",
    article: "https://gastro.med.ubc.ca/education/",
  },
  {
    name: "Adult Infectious Diseases",
    url: "https://id.med.ubc.ca/education/infectious-diseases-medical-education/subspecialty-training/",
    article: "https://id.med.ubc.ca/education/subspecialty-training/",
  },
  {
    name: "Adult Nephrology",
    url: "https://nephrology.medicine.ubc.ca/education/postgraduate-residency-program/",
    article: "https://nephrology.medicine.ubc.ca/education/postgraduate-residency-program/",
  },
  {
    name: "Adult Palliative Medicine",
    url: "https://palliativecare.med.ubc.ca/education/postgrad/royal-college-subspecialty-residency-programs/",
    article: "https://palliativecare.med.ubc.ca/education/postgrad/royal-college-subspecialty-residency-programs/",
  },
  {
    name: "Adult Respirology",
    url: "https://respiratory.med.ubc.ca/education/",
    article: "https://respiratory.med.ubc.ca/training/",
  },
  {
    name: "Adult Rheumatology",
    url: "https://rheumatology.med.ubc.ca/education/residency/",
    article: "https://rheumatology.med.ubc.ca/education/residency/",
  },
  {
    name: "General Internal Medicine",
    url: "https://gim.med.ubc.ca/education/gim-fellowship/",
    article: "https://gim.med.ubc.ca/education/gim-fellowship/",
  },
  {
    name: "Geriatric Medicine",
    url: "https://geriatrics.med.ubc.ca/residency-and-education.php",
    article: "https://geriatrics.med.ubc.ca/residency-and-education.php",
  },
  {
    name: "Hematology",
    url: "https://hematology.med.ubc.ca/education-training/",
    article: "https://hematology.med.ubc.ca/education/",
  },
  {
    name: "Medical Oncology",
    url: "https://medicaloncology.med.ubc.ca/training-programs/medical-oncology/",
    article: "https://medicaloncology.med.ubc.ca/training-programs/medical-oncology/",
  },
  {
    name: "Gynecologic Oncology",
    url: "https://obgyn.ubc.ca/education/subspecialties/gynecologic-oncology/",
    article: "https://obgyn.ubc.ca/education/subspecialties/gynecologic-oncology/",
  },
  {
    name: "Gynecological Reproductive Endocrinology & Infertility",
    url: "https://obgyn.ubc.ca/education/subspecialties/reproductive-endocrinology-infertility/",
    article: "https://obgyn.ubc.ca/education/subspecialties/reproductive-endocrinology-infertility/",
  },
  {
    name: "Maternal Fetal Medicine",
    url: "https://obgyn.ubc.ca/education/subspecialties/maternal-fetal-medicine/",
    article: "https://obgyn.ubc.ca/education/subspecialties/maternal-fetal-medicine/",
  },
  {
    name: "Adolescent Medicine",
    url: "https://pediatrics.med.ubc.ca/division-and-centers/adolescent-medicine/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/adolescent-medicine/",
  },
  {
    name: "Developmental Pediatrics",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/developmental-pediatrics/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/developmental-pediatrics/",
  },
  {
    name: "Neonatal-Perinatal Medicine",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/neonatology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/neonatology/",
  },
  {
    name: "Pediatric Cardiology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/cardiology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/cardiology/",
  },
  {
    name: "Pediatric Clinical Immunology and Allergy",
    url: "https://pediatrics.med.ubc.ca/education/fellowship/",
    article: "https://pediatrics.med.ubc.ca/education/fellowship/",
  },
  {
    name: "Pediatric Critical Care Medicine",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/critical-care/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/critical-care/",
  },
  {
    name: "Pediatric Emergency Medicine",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/emergency-medicine/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/emergency-medicine/",
  },
  {
    name: "Pediatric Gastroenterology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/gastroenterology-hepatology-nutrition/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/gastroenterology-hepatology-nutrition/",
  },
  {
    name: "Pediatric Hematology/Oncology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/hematology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/hematology/",
  },
  {
    name: "Pediatric Infectious Diseases",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/infectious-diseases/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/infectious-diseases/",
  },
  {
    name: "Pediatric Nephrology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/nephrology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/nephrology/",
  },
  {
    name: "Pediatric Palliative Medicine",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/palliative-medicine/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/palliative-medicine/",
  },
  {
    name: "Pediatric Respiratory",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/respiratory-medicine/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/respiratory-medicine/",
  },
  {
    name: "Pediatric Rheumatology",
    url: "https://pediatrics.med.ubc.ca/divisions-centres/rheumatology/",
    article: "https://pediatrics.med.ubc.ca/divisions-centres/rheumatology/",
  },
  {
    name: "Child & Adolescent Psychiatry",
    url: "https://psychiatry.ubc.ca/education/residency-and-subspecialty-training-in-psychiatry/subspecialty-training-in-psychiatry/",
    article:
      "https://psychiatry.ubc.ca/education/residency-and-subspecialty-training-in-psychiatry/subspecialty-training-in-psychiatry/",
  },
  {
    name: "Neuroradiology",
    url: "https://radiology.med.ubc.ca/education/residency/neuroradiology/",
    article: "https://radiology.med.ubc.ca/education/residency/neuroradiology/",
  },
  {
    name: "Nuclear Medicine",
    url: "https://radiology.med.ubc.ca/education/post-graduate-trainee-program/",
    article: "https://radiology.med.ubc.ca/education/post-graduate-trainee-program/",
  },
  {
    name: "Pediatric Radiology",
    url: "https://radiology.med.ubc.ca/education/fellowship-programs/pediatric-radiology/",
    article: "https://radiology.med.ubc.ca/education/residency/pediatric-radiology/",
  },
  {
    name: "Colorectal Surgery",
    url: "https://surgery.med.ubc.ca/colorectal-surgery/",
    article: "https://surgery.med.ubc.ca/colorectal-surgery/",
  },
  {
    name: "General Surgical Oncology",
    url: "https://surgery.med.ubc.ca/education/postgraduate-education/general-surgical-oncology-program/",
    article: "https://surgery.med.ubc.ca/education/postgraduate-education/general-surgical-oncology-program/",
  },
  {
    name: "Pediatric Surgery",
    url: "https://surgery.med.ubc.ca/pediatric-surgery-residency-program/",
    article: "https://surgery.med.ubc.ca/pediatric-surgery-residency-program/",
  },
  {
    name: "Thoracic Surgery",
    url: "https://surgery.med.ubc.ca/thoracic-surgery-residency-program/",
    article: "https://surgery.med.ubc.ca/thoracic-surgery-residency-program/",
  },
  {
    name: "Clinician Investigator Program",
    url: "https://cip.med.ubc.ca/",
    article: "https://cip.med.ubc.ca/",
  },
  {
    name: "Surgical Foundations",
    url: "https://surgery.med.ubc.ca/education/postgraduate-education/surgical-foundations-residency-program/",
    article: "https://surgery.med.ubc.ca/education/postgraduate-education/surgical-foundations-residency-program/",
  },
];

/**
 * Area of Focused Competence fellowships linked from the AFC directory. Transfusion
 * Medicine publishes only a PDF and has no prose article; it is recorded below rather
 * than counted as a covered program.
 */
export const PGME_AFC_PROGRAMS: readonly PgmeProgram[] = [
  {
    name: "Acute Point of Care Ultrasonography",
    url: "https://emergency.med.ubc.ca/education/em-ultrasound-fellowship/",
    article: "https://emergency.med.ubc.ca/education/em-ultrasound-fellowship/",
  },
  {
    name: "Adult Thrombosis Medicine",
    url: "https://gim.med.ubc.ca/education/thrombosis-training/",
    article: "https://gim.med.ubc.ca/education/thrombosis-training/",
  },
  {
    name: "Brachytherapy",
    url: "https://surgery.med.ubc.ca/divisions/radiation-oncology/",
    article: "https://surgery.med.ubc.ca/divisions/radiation-oncology/",
  },
  {
    name: "Child Maltreatment Pediatrics",
    url: "https://educ.ubc.ca/sos/",
    article: "https://educ.ubc.ca/sos/",
  },
  {
    name: "Pediatric & Perinatal Pathology",
    url: "https://pathology.ubc.ca/",
    article: "https://pathology.ubc.ca/",
  },
  {
    name: "Retina",
    url: "https://ophthalmology.med.ubc.ca/education/fellowships/retina-vitreous/",
    article: "https://ophthalmology.med.ubc.ca/education/fellowships/retina-vitreous/",
  },
  {
    name: "Sleep Disorder Medicine",
    url: "https://respiratory.med.ubc.ca/training/sleep-fellowship-program/",
    article: "https://respiratory.med.ubc.ca/training/sleep-fellowship-program/",
  },
];

/** AFC program whose directory link is a PDF, so the prose lane cannot collect it. */
export const PGME_AFC_ATTACHMENT_ONLY = {
  name: "Transfusion Medicine",
  url: "https://ubc-pathology.sites.olt.ubc.ca/files/2020/10/TransfusionMedicine2020.pdf",
  reason: "The directory links only a PDF program description; the prose lane excludes attachments.",
} as const;
