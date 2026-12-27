import { apiData, apiList } from "@/lib/api/client";
import type { PublicJob } from "@/lib/api/types";

export type JobListQuery = {
  page?: number;
  limit?: number;
  q?: string;
  designation?: string;
  locationId?: string;
  industryId?: string;
  departmentId?: string;
  skillId?: string;
  qualificationId?: string;
  experienceMin?: number;
  experienceMax?: number;
  salaryMin?: number;
  salaryMax?: number;
};

function toQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

export async function listPublicJobs(query: JobListQuery = {}, signal?: AbortSignal) {
  return apiList<PublicJob>(`/jobs${toQuery(query)}`, { signal });
}

export async function getPublicJob(jobId: string, signal?: AbortSignal) {
  return apiData<PublicJob>(`/jobs/${jobId}`, { signal });
}

export async function listOrgJobs(signal?: AbortSignal) {
  return apiList<PublicJob>("/organization/jobs", { auth: true, signal });
}

export async function getOrgJob(jobId: string, signal?: AbortSignal) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}`, {
    auth: true,
    signal,
  });
}

export async function createOrgJob(body: Record<string, unknown>) {
  return apiData<PublicJob>("/organization/jobs", {
    method: "POST",
    auth: true,
    body,
  });
}

export async function updateOrgJob(jobId: string, body: Record<string, unknown>) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}`, {
    method: "PATCH",
    auth: true,
    body,
  });
}

export async function submitOrgJob(jobId: string) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}/submit`, {
    method: "POST",
    auth: true,
  });
}

export async function pauseOrgJob(jobId: string) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}/pause`, {
    method: "POST",
    auth: true,
  });
}

export async function resumeOrgJob(jobId: string) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}/resume`, {
    method: "POST",
    auth: true,
  });
}

export async function closeOrgJob(jobId: string) {
  return apiData<PublicJob>(`/organization/jobs/${jobId}/close`, {
    method: "POST",
    auth: true,
  });
}
