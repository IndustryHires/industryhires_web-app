import { apiData } from "@/lib/api/client";

export type CandidateProfileDto = {
  id: string;
  fullName: string;
  currentCity?: string | null;
  preferredLocationIds?: string[];
  designation?: string | null;
  specialization?: string | null;
  totalExperienceYears?: string | number | null;
  industrialExperienceYears?: string | number | null;
  currentCompany?: string | null;
  department?: { id: string; name: string } | null;
  qualification?: { id: string; name: string } | null;
  skills?: { skill?: { id: string; name: string } }[];
};

export async function getMyCandidateProfile(signal?: AbortSignal) {
  return apiData<CandidateProfileDto>("/candidates/me", { auth: true, signal });
}

export async function updateMyCandidateProfile(body: Record<string, unknown>) {
  return apiData<CandidateProfileDto>("/candidates/me", {
    method: "PATCH",
    auth: true,
    body,
  });
}
