import { apiData, apiList } from "@/lib/api/client";

export type ApplicationDto = {
  id: string;
  status: string;
  createdAt?: string;
  job?: {
    id: string;
    title: string;
    status?: string;
    organization?: { id: string; name: string } | null;
    location?: { id: string; name: string } | null;
  } | null;
  resume?: { fileName?: string | null } | null;
  candidate?: {
    id: string;
    fullName: string;
    totalExperienceYears?: string | number | null;
  } | null;
  screening?: { summary?: string | null; outcome?: string | null } | null;
  releases?: { id: string; releasedAt: string }[];
};

export async function applyToJob(
  jobId: string,
  body: { resumeId: string; consentAccepted: true; consentVersion: string },
) {
  return apiData<ApplicationDto>(`/jobs/${jobId}/applications`, {
    method: "POST",
    auth: true,
    body,
  });
}

export async function listMyApplications(signal?: AbortSignal) {
  return apiList<ApplicationDto>("/candidate/applications", {
    auth: true,
    signal,
  });
}

export async function listOrgApplications(signal?: AbortSignal) {
  return apiList<ApplicationDto>("/organization/applications", {
    auth: true,
    signal,
  });
}
