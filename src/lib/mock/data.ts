export type JobStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "PAUSED"
  | "REJECTED"
  | "EXPIRED"
  | "CLOSED";

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_SCREENING"
  | "RELEASED"
  | "REJECTED_BY_ADMIN"
  | "INTERVIEW"
  | "HIRED"
  | "REJECTED_BY_ORG";

export type OrgVerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";

export type Job = {
  id: string;
  title: string;
  organization: string;
  organizationId: string;
  location: string;
  department: string;
  industry: string;
  employmentType: "Full-time" | "Contract";
  experience: string;
  description: string;
  requirements: string[];
  status: JobStatus;
  screenedLabel: boolean;
  postedAt: string;
  closingDate: string;
};

export type Application = {
  id: string;
  jobId: string;
  jobTitle: string;
  organization: string;
  candidateName: string;
  candidateId: string;
  location: string;
  status: ApplicationStatus;
  submittedAt: string;
  experienceYears: number;
  skills: string[];
  resumeName: string;
  screeningNote?: string;
};

export type Organization = {
  id: string;
  name: string;
  type: "COMPANY" | "AGENCY";
  location: string;
  verification: OrgVerificationStatus;
  jobsOpen: number;
  members: number;
};

export type Resume = {
  id: string;
  fileName: string;
  status: "PROCESSING" | "READY" | "FAILED";
  uploadedAt: string;
  isPrimary: boolean;
};

export type CandidateProfile = {
  fullName: string;
  email: string;
  phone: string;
  preferredLocations: string[];
  departments: string[];
  experienceYears: number;
  summary: string;
};

export const LOCATIONS = ["Ankleshwar", "Panoli", "Jhagadia", "Dahej"] as const;
export const INDUSTRIES = [
  "Chemical",
  "Pharmaceutical",
  "Specialty Chemicals",
  "Pesticides",
  "Pigments",
  "Manufacturing",
] as const;
export const DEPARTMENTS = [
  "Production",
  "EHS",
  "QA",
  "QC",
  "Engineering",
  "Instrumentation",
  "Warehouse",
] as const;

export const JOBS: Job[] = [
  {
    id: "job_ank_prod_01",
    title: "Shift Supervisor — Batch Production",
    organization: "Narmada Specialty Chem",
    organizationId: "org_narmada",
    location: "Ankleshwar, Gujarat",
    department: "Production",
    industry: "Specialty Chemicals",
    employmentType: "Full-time",
    experience: "5–8 years",
    description:
      "Lead a 12-person batch production shift on multipurpose reactors. Own handover quality, near-miss reporting, and daily output against the weekly plan.",
    requirements: [
      "Diploma / B.E. Chemical or equivalent plant experience",
      "Hands-on with SOP-driven batch operations",
      "Comfortable with shift roster including nights",
    ],
    status: "PUBLISHED",
    screenedLabel: true,
    postedAt: "2026-11-18",
    closingDate: "2026-12-15",
  },
  {
    id: "job_dahej_ehs_02",
    title: "EHS Officer",
    organization: "Gulfport Pigments Pvt Ltd",
    organizationId: "org_gulfport",
    location: "Dahej, Gujarat",
    department: "EHS",
    industry: "Pigments",
    employmentType: "Full-time",
    experience: "3–6 years",
    description:
      "Run permit-to-work, incident investigation, and contractor safety induction for a pigments site expanding its dispersions line.",
    requirements: [
      "Diploma / B.E. with EHS certification preferred",
      "Site experience in chemical or pigments manufacturing",
      "Clear written English for audit packs",
    ],
    status: "PUBLISHED",
    screenedLabel: true,
    postedAt: "2026-11-16",
    closingDate: "2026-12-10",
  },
  {
    id: "job_panoli_inst_03",
    title: "Instrumentation Engineer — DCS/PLC",
    organization: "Kaveri Process Systems",
    organizationId: "org_kaveri",
    location: "Panoli, Gujarat",
    department: "Instrumentation",
    industry: "Chemical",
    employmentType: "Full-time",
    experience: "4–7 years",
    description:
      "Maintain and improve DCS/PLC loops across utilities and process units. Partner with production on trip reviews and shutdown punch lists.",
    requirements: [
      "B.E. Instrumentation / Electronics",
      "DCS or PLC troubleshooting experience",
      "Willingness for plant-floor call-outs",
    ],
    status: "PUBLISHED",
    screenedLabel: true,
    postedAt: "2026-11-14",
    closingDate: "2026-12-20",
  },
  {
    id: "job_jhag_qa_04",
    title: "QA Executive — GMP Documentation",
    organization: "Bharuch Formulations Co.",
    organizationId: "org_bharuch",
    location: "Jhagadia, Gujarat",
    department: "QA",
    industry: "Pharmaceutical",
    employmentType: "Full-time",
    experience: "2–5 years",
    description:
      "Own batch record review, deviation close-out, and change-control paperwork for an oral solids block.",
    requirements: [
      "B.Pharm / M.Sc with GMP exposure",
      "Strong documentation discipline",
      "Familiarity with CAPA workflows",
    ],
    status: "PUBLISHED",
    screenedLabel: true,
    postedAt: "2026-11-12",
    closingDate: "2026-12-05",
  },
  {
    id: "job_ank_wh_05",
    title: "Warehouse In-charge",
    organization: "Narmada Specialty Chem",
    organizationId: "org_narmada",
    location: "Ankleshwar, Gujarat",
    department: "Warehouse",
    industry: "Specialty Chemicals",
    employmentType: "Full-time",
    experience: "6–10 years",
    description:
      "Run RM/FG stores with FIFO discipline, hazardous material segregation, and SAP inventory accuracy above 98%.",
    requirements: [
      "Prior chemical warehouse leadership",
      "SAP MM familiarity",
      "Forklift / MH equipment oversight",
    ],
    status: "PUBLISHED",
    screenedLabel: true,
    postedAt: "2026-11-10",
    closingDate: "2026-12-18",
  },
  {
    id: "job_draft_org_01",
    title: "Mechanical Maintenance Engineer",
    organization: "Narmada Specialty Chem",
    organizationId: "org_narmada",
    location: "Ankleshwar, Gujarat",
    department: "Engineering",
    industry: "Specialty Chemicals",
    employmentType: "Full-time",
    experience: "3–5 years",
    description: "Draft role for rotating equipment ownership — not yet submitted for review.",
    requirements: ["B.E. Mechanical", "Pump and agitator overhaul experience"],
    status: "DRAFT",
    screenedLabel: false,
    postedAt: "2026-11-20",
    closingDate: "2026-12-30",
  },
  {
    id: "job_pending_org_02",
    title: "QC Chemist — Wet Lab",
    organization: "Gulfport Pigments Pvt Ltd",
    organizationId: "org_gulfport",
    location: "Dahej, Gujarat",
    department: "QC",
    industry: "Pigments",
    employmentType: "Full-time",
    experience: "2–4 years",
    description: "Awaiting IndustryHires moderation before publish.",
    requirements: ["B.Sc Chemistry", "Wet lab titration experience"],
    status: "PENDING_REVIEW",
    screenedLabel: false,
    postedAt: "2026-11-21",
    closingDate: "2026-12-28",
  },
];

export const APPLICATIONS: Application[] = [
  {
    id: "app_01",
    jobId: "job_ank_prod_01",
    jobTitle: "Shift Supervisor — Batch Production",
    organization: "Narmada Specialty Chem",
    candidateName: "Ravi Solanki",
    candidateId: "cand_ravi",
    location: "Ankleshwar",
    status: "UNDER_SCREENING",
    submittedAt: "2026-11-19",
    experienceYears: 7,
    skills: ["Batch operations", "Process Safety", "SAP"],
    resumeName: "Ravi_Solanki_CV.pdf",
    screeningNote: "Strong shift lead background; verify night-shift comfort.",
  },
  {
    id: "app_02",
    jobId: "job_dahej_ehs_02",
    jobTitle: "EHS Officer",
    organization: "Gulfport Pigments Pvt Ltd",
    candidateName: "Meera Chauhan",
    candidateId: "cand_meera",
    location: "Dahej",
    status: "RELEASED",
    submittedAt: "2026-11-17",
    experienceYears: 5,
    skills: ["Permit to work", "Incident investigation", "Contractor safety"],
    resumeName: "Meera_Chauhan_EHS.pdf",
    screeningNote: "Released — site EHS fit looks solid.",
  },
  {
    id: "app_03",
    jobId: "job_panoli_inst_03",
    jobTitle: "Instrumentation Engineer — DCS/PLC",
    organization: "Kaveri Process Systems",
    candidateName: "Amit Desai",
    candidateId: "cand_amit",
    location: "Panoli",
    status: "SUBMITTED",
    submittedAt: "2026-11-21",
    experienceYears: 4,
    skills: ["DCS", "PLC", "Loop checking"],
    resumeName: "Amit_Desai_Inst.pdf",
  },
  {
    id: "app_04",
    jobId: "job_jhag_qa_04",
    jobTitle: "QA Executive — GMP Documentation",
    organization: "Bharuch Formulations Co.",
    candidateName: "Sneha Patel",
    candidateId: "cand_sneha",
    location: "Jhagadia",
    status: "INTERVIEW",
    submittedAt: "2026-11-13",
    experienceYears: 3,
    skills: ["GMP", "CAPA", "Batch records"],
    resumeName: "Sneha_Patel_QA.pdf",
    screeningNote: "Released earlier; org moved to interview.",
  },
];

export const ORGANIZATIONS: Organization[] = [
  {
    id: "org_narmada",
    name: "Narmada Specialty Chem",
    type: "COMPANY",
    location: "Ankleshwar",
    verification: "VERIFIED",
    jobsOpen: 2,
    members: 4,
  },
  {
    id: "org_gulfport",
    name: "Gulfport Pigments Pvt Ltd",
    type: "COMPANY",
    location: "Dahej",
    verification: "PENDING",
    jobsOpen: 1,
    members: 3,
  },
  {
    id: "org_kaveri",
    name: "Kaveri Process Systems",
    type: "COMPANY",
    location: "Panoli",
    verification: "VERIFIED",
    jobsOpen: 1,
    members: 2,
  },
  {
    id: "org_agency_west",
    name: "West Belt Talent Partners",
    type: "AGENCY",
    location: "Bharuch",
    verification: "UNVERIFIED",
    jobsOpen: 0,
    members: 1,
  },
];

export const RESUMES: Resume[] = [
  {
    id: "res_01",
    fileName: "Aryan_Patel_Production.pdf",
    status: "READY",
    uploadedAt: "2026-11-08",
    isPrimary: true,
  },
  {
    id: "res_02",
    fileName: "Aryan_Patel_Short.pdf",
    status: "READY",
    uploadedAt: "2026-10-22",
    isPrimary: false,
  },
];

export const CANDIDATE_PROFILE: CandidateProfile = {
  fullName: "Aryan Patel",
  email: "aryan.patel@example.com",
  phone: "9876543210",
  preferredLocations: ["Ankleshwar", "Panoli"],
  departments: ["Production", "Engineering"],
  experienceYears: 6,
  summary:
    "Production supervisor with multipurpose reactor experience across Ankleshwar specialty chemical plants. Comfortable owning shift KPIs and EHS near-miss close-outs.",
};

export const ADMIN_STATS = {
  pendingOrgVerifications: 2,
  jobsInReview: 1,
  applicationsToScreen: 2,
  releasedThisWeek: 5,
};

export function delay(ms = 600, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = setTimeout(() => resolve(), ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

export function publishedJobs() {
  return JOBS.filter((j) => j.status === "PUBLISHED");
}

export function getJob(id: string) {
  return JOBS.find((j) => j.id === id);
}
