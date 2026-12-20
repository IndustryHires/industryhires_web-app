export type FeaturedJob = {
  id: string;
  title: string;
  organization: string;
  location: string;
  department: string;
  industry: string;
  employmentType: "Full-time" | "Contract";
  experience: string;
  screened: boolean;
};

export const FEATURED_JOBS: FeaturedJob[] = [
  {
    id: "job_rtm_prod_01",
    title: "Shift Supervisor — Batch Production",
    organization: "Maasvlakte Specialty Chem",
    location: "Rotterdam, Netherlands",
    department: "Production",
    industry: "Specialty Chemicals",
    employmentType: "Full-time",
    experience: "5–8 years",
    screened: true,
  },
  {
    id: "job_hou_ehs_02",
    title: "EHS Officer",
    organization: "Gulfport Pigments Inc.",
    location: "Houston, Texas, United States",
    department: "EHS",
    industry: "Pigments",
    employmentType: "Full-time",
    experience: "3–6 years",
    screened: true,
  },
  {
    id: "job_sin_inst_03",
    title: "Instrumentation Engineer — DCS/PLC",
    organization: "Jurong Process Systems",
    location: "Jurong Island, Singapore",
    department: "Instrumentation",
    industry: "Chemical",
    employmentType: "Full-time",
    experience: "4–7 years",
    screened: true,
  },
  {
    id: "job_lud_qa_04",
    title: "QA Executive — GMP Documentation",
    organization: "Rhine Formulations GmbH",
    location: "Ludwigshafen, Germany",
    department: "QA",
    industry: "Pharmaceutical",
    employmentType: "Full-time",
    experience: "2–5 years",
    screened: true,
  },
];

export type FeaturedState = "ok" | "empty" | "error";

export function parseFeaturedState(
  value: string | string[] | undefined,
): FeaturedState {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "empty" || raw === "error") return raw;
  return "ok";
}

/** Mock fetch shaped like a future API list response. */
export async function fetchFeaturedJobs(
  state: FeaturedState,
  signal?: AbortSignal,
): Promise<FeaturedJob[]> {
  await delay(720, signal);

  if (state === "error") {
    throw new Error("Could not load openings. Check your connection and try again.");
  }
  if (state === "empty") return [];
  return FEATURED_JOBS;
}

function delay(ms: number, signal?: AbortSignal) {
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
