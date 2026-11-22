import { apiData, apiList } from "@/lib/api/client";
import type { PublicJob } from "@/lib/api/types";
import type { ApplicationDto } from "@/lib/api/applications";

export type AdminDashboard = {
  candidates: number;
  organizations: number;
  pendingOrgs: number;
  pendingJobs: number;
  applications: number;
  publishedJobs: number;
};

export type AdminOrganization = {
  id: string;
  name: string;
  type: string;
  verificationStatus: string;
  location?: { id: string; name: string } | null;
  _count?: { members?: number; jobs?: number };
};

export async function getAdminDashboard(signal?: AbortSignal) {
  return apiData<AdminDashboard>("/admin/dashboard", { auth: true, signal });
}

export async function listAdminOrganizations(signal?: AbortSignal) {
  return apiList<AdminOrganization>("/admin/organizations", {
    auth: true,
    signal,
  });
}

export async function setOrgVerification(
  organizationId: string,
  status: "VERIFIED" | "REJECTED",
  notes?: string,
) {
  return apiData<AdminOrganization>(
    `/admin/organizations/${organizationId}/verification`,
    {
      method: "PATCH",
      auth: true,
      body: { status, notes },
    },
  );
}

export async function listAdminJobs(query = "page=1&limit=50", signal?: AbortSignal) {
  return apiList<PublicJob>(`/admin/jobs?${query}`, { auth: true, signal });
}

export async function moderateJob(
  jobId: string,
  decision: "PUBLISHED" | "REJECTED",
  notes?: string,
) {
  return apiData<PublicJob>(`/admin/jobs/${jobId}/moderation`, {
    method: "PATCH",
    auth: true,
    body: { decision, notes },
  });
}

export async function listAdminApplications(
  query = "page=1&limit=50",
  signal?: AbortSignal,
) {
  return apiList<ApplicationDto>(`/admin/applications?${query}`, {
    auth: true,
    signal,
  });
}

export async function getAdminApplication(applicationId: string, signal?: AbortSignal) {
  return apiData<ApplicationDto>(`/admin/applications/${applicationId}`, {
    auth: true,
    signal,
  });
}

export async function updateScreening(
  applicationId: string,
  body: Record<string, unknown>,
) {
  return apiData<ApplicationDto>(
    `/admin/applications/${applicationId}/screening`,
    {
      method: "PATCH",
      auth: true,
      body,
    },
  );
}

export async function addScreeningNote(applicationId: string, body: string) {
  return apiData<unknown>(`/admin/applications/${applicationId}/notes`, {
    method: "POST",
    auth: true,
    body: { body },
  });
}

export async function releaseApplication(applicationId: string) {
  return apiData<unknown>(`/admin/applications/${applicationId}/release`, {
    method: "POST",
    auth: true,
  });
}
