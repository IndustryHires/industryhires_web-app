import { apiBlob, apiData, apiList } from "@/lib/api/client";
import type { PublicJob, TaxonomyItem } from "@/lib/api/types";
import type {
  ApplicationDto,
  HiringOutcomeDto,
  InterviewDto,
} from "@/lib/api/applications";
import type { OrgVerificationRecord } from "@/lib/api/organizations";

export type AdminDashboard = {
  totalCandidates: number;
  activeCandidates: number;
  totalCompanies: number;
  verifiedCompanies: number;
  totalAgencies: number;
  verifiedAgencies: number;
  totalActiveVacancies: number;
  totalApplications: number;
  applicationsPendingScreening: number;
  shortlistedCandidates: number;
  interviewInProgress: number;
  successfulHires: number;
  // Legacy keys still returned by the API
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
  type: "COMPANY" | "AGENCY" | string;
  verificationStatus: string;
  address?: string | null;
  website?: string | null;
  description?: string | null;
  contactPersonName?: string | null;
  hrEmail?: string | null;
  businessDetails?: string | null;
  logoKey?: string | null;
  createdAt?: string;
  industrialArea?: TaxonomyItem | null;
  industry?: TaxonomyItem | null;
  verifications?: OrgVerificationRecord[];
  _count?: { members?: number; jobs?: number };
};

export type AdminCandidateDto = {
  id: string;
  fullName: string;
  currentCity?: string | null;
  designation?: string | null;
  currentCompany?: string | null;
  totalExperienceYears?: string | number | null;
  industrialExperienceYears?: string | number | null;
  noticePeriodDays?: number | null;
  jobSearchStatus?: string | null;
  createdAt?: string;
  department?: TaxonomyItem | null;
  user?: {
    id: string;
    email: string;
    phone?: string | null;
    status: string;
  } | null;
  profileVerifiedAt?: string | null;
  duplicateHints?: {
    samePhoneCandidateIds: string[];
    hasDuplicatePhone: boolean;
  };
};

export type AdminCandidateResume = {
  id: string;
  fileName: string;
  contentType?: string;
  sizeBytes?: number;
  status: string;
  isDefault: boolean;
  createdAt: string;
};

export type AdminCandidateDetail = AdminCandidateDto & {
  specialization?: string | null;
  currentEmploymentStatus?: string | null;
  currentSalary?: number | null;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  preferredLocationIds?: string[];
  qualification?: TaxonomyItem | null;
  skills?: { skill?: TaxonomyItem }[];
  resumes?: AdminCandidateResume[];
  user?: {
    id: string;
    email: string;
    phone?: string | null;
    status: string;
    emailVerifiedAt?: string | null;
  } | null;
};

export type DeletionRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED";

export type AdminDeletionRequest = {
  id: string;
  userId: string;
  reason?: string | null;
  status: DeletionRequestStatus;
  reviewerId?: string | null;
  reviewNotes?: string | null;
  processedAt?: string | null;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    phone?: string | null;
    role: string;
    status: string;
    candidateProfile?: { id: string; fullName: string } | null;
  } | null;
};

export type HiringFeedbackItem = {
  id: string;
  status: string;
  updatedAt?: string;
  candidate?: {
    id: string;
    fullName: string;
    designation?: string | null;
    totalExperienceYears?: string | number | null;
  } | null;
  job?: {
    id: string;
    title: string;
    organization?: { id: string; name: string; type?: string } | null;
  } | null;
  interviews?: InterviewDto[];
  outcome?: HiringOutcomeDto | null;
};

export type AuditLogDto = {
  id: string;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
};

export async function getAdminDashboard(signal?: AbortSignal) {
  return apiData<AdminDashboard>("/admin/dashboard", { auth: true, signal });
}

export async function listAdminOrganizations(
  query = "page=1&limit=25",
  signal?: AbortSignal,
) {
  return apiList<AdminOrganization>(`/admin/organizations?${query}`, {
    auth: true,
    signal,
  });
}

export async function getOrgVerificationDocUrl(
  organizationId: string,
  documentKey: string,
) {
  return apiData<{ url: string; expiresInSeconds: number }>(
    `/admin/organizations/${organizationId}/verification-document?documentKey=${encodeURIComponent(documentKey)}`,
    { auth: true },
  );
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

export async function listAdminJobs(query = "page=1&limit=25", signal?: AbortSignal) {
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

export type AdminJobStatusAction = "PAUSED" | "CLOSED" | "PUBLISHED" | "REJECTED";

export async function setAdminJobStatus(
  jobId: string,
  status: AdminJobStatusAction,
  notes?: string,
) {
  return apiData<PublicJob>(`/admin/jobs/${jobId}/status`, {
    method: "PATCH",
    auth: true,
    body: { status, notes },
  });
}

export async function downloadShortlistReport(jobId: string) {
  return apiBlob(`/admin/jobs/${jobId}/shortlist-report.pdf`);
}

export async function listAdminApplications(
  query = "page=1&limit=25",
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

export async function listAdminCandidates(
  query = "page=1&limit=25",
  signal?: AbortSignal,
) {
  return apiList<AdminCandidateDto>(`/admin/candidates?${query}`, {
    auth: true,
    signal,
  });
}

export async function getAdminCandidate(candidateId: string, signal?: AbortSignal) {
  return apiData<AdminCandidateDetail>(`/admin/candidates/${candidateId}`, {
    auth: true,
    signal,
  });
}

export async function setCandidateVerified(candidateId: string, verified: boolean) {
  return apiData<{ id: string; profileVerifiedAt?: string | null }>(
    `/admin/candidates/${candidateId}/verify`,
    { method: "PATCH", auth: true, body: { verified } },
  );
}

export async function setCandidateDisabled(
  candidateId: string,
  disabled: boolean,
  reason?: string,
) {
  return apiData<{ id: string; status: string }>(
    `/admin/candidates/${candidateId}/status`,
    { method: "PATCH", auth: true, body: { disabled, reason } },
  );
}

export async function listDeletionRequests(
  query = "page=1&limit=25",
  signal?: AbortSignal,
) {
  return apiList<AdminDeletionRequest>(`/admin/deletion-requests?${query}`, {
    auth: true,
    signal,
  });
}

export async function reviewDeletionRequest(
  requestId: string,
  status: "APPROVED" | "REJECTED" | "COMPLETED",
  reviewNotes?: string,
) {
  return apiData<AdminDeletionRequest>(`/admin/deletion-requests/${requestId}`, {
    method: "PATCH",
    auth: true,
    body: { status, reviewNotes },
  });
}

export async function listHiringFeedback(
  query = "page=1&limit=25",
  signal?: AbortSignal,
) {
  return apiList<HiringFeedbackItem>(`/admin/hiring-feedback?${query}`, {
    auth: true,
    signal,
  });
}

export async function listAdminAuditLogs(
  query = "page=1&limit=25",
  signal?: AbortSignal,
) {
  return apiList<AuditLogDto>(`/admin/audit-logs?${query}`, {
    auth: true,
    signal,
  });
}

export async function forceApproveResume(resumeId: string) {
  return apiData<{ id: string; status: string }>(
    `/admin/resumes/${resumeId}/force-approve`,
    { method: "POST", auth: true },
  );
}
