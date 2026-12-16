import { apiData, apiList } from "@/lib/api/client";
import type { TaxonomyItem } from "@/lib/api/types";

export type ApplicationHistoryItem = {
  id: string;
  fromStatus?: string | null;
  toStatus: string;
  reason?: string | null;
  createdAt: string;
};

export type InterviewDto = {
  id: string;
  scheduledAt: string;
  mode: "IN_PERSON" | "PHONE" | "VIDEO" | string;
  location?: string | null;
  notes?: string | null;
  status?: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW" | string;
  feedback?: string | null;
  createdAt?: string;
};

export type HiringOutcomeDto = {
  id: string;
  status: "SELECTED" | "REJECTED" | "JOINED" | "OFFER_DECLINED" | string;
  offerDate?: string | null;
  joiningDate?: string | null;
  notes?: string | null;
};

export type ScreeningNoteDto = {
  id: string;
  body: string;
  createdAt: string;
  author?: { id: string; email: string } | null;
};

export type ScreeningDto = {
  id?: string;
  outcome?: string | null;
  relevantExperience?: boolean | null;
  salaryExpectation?: number | null;
  currentSalary?: number | null;
  noticePeriodDays?: number | null;
  interestConfirmed?: boolean | null;
  interestedInJob?: "YES" | "NO" | "UNKNOWN" | null;
  callAttempted?: boolean | null;
  candidateContacted?: boolean | null;
  currentJobStatus?: string | null;
  whatsappFollowUpStatus?:
    | "NOT_NEEDED"
    | "MESSAGE_SENT"
    | "AWAITING_REPLY"
    | "REPLIED"
    | "NO_RESPONSE"
    | null;
  lastContactAt?: string | null;
  summary?: string | null;
};

export type ApplicationDto = {
  id: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  job?: {
    id: string;
    title: string;
    designation?: string | null;
    status?: string;
    organizationId?: string;
    organization?: {
      id: string;
      name: string;
      type?: string;
      verificationStatus?: string;
    } | null;
    location?: TaxonomyItem | null;
    department?: TaxonomyItem | null;
  } | null;
  resume?: {
    id?: string;
    resumeId?: string;
    fileName?: string | null;
    contentType?: string | null;
    sizeBytes?: number | null;
  } | null;
  candidate?: {
    id: string;
    fullName: string;
    currentCity?: string | null;
    designation?: string | null;
    currentCompany?: string | null;
    specialization?: string | null;
    currentEmploymentStatus?: string | null;
    jobSearchStatus?: string | null;
    currentSalary?: number | null;
    totalExperienceYears?: string | number | null;
    industrialExperienceYears?: string | number | null;
    noticePeriodDays?: number | null;
    expectedSalaryMin?: number | null;
    expectedSalaryMax?: number | null;
    profilePhotoKey?: string | null;
    department?: TaxonomyItem | null;
    qualification?: TaxonomyItem | null;
    skills?: { skill?: TaxonomyItem }[];
    user?: { email?: string; phone?: string | null; status?: string } | null;
  } | null;
  profileSnapshot?: Record<string, unknown> | null;
  screening?: ScreeningDto | null;
  notes?: ScreeningNoteDto[];
  history?: ApplicationHistoryItem[];
  interviews?: InterviewDto[];
  outcome?: HiringOutcomeDto | null;
  releases?: { id: string; organizationId?: string; releasedAt: string }[];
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

export async function listMyApplications(query = "page=1&limit=50", signal?: AbortSignal) {
  return apiList<ApplicationDto>(`/candidate/applications?${query}`, {
    auth: true,
    signal,
  });
}

export async function getMyApplication(applicationId: string, signal?: AbortSignal) {
  return apiData<ApplicationDto>(`/candidate/applications/${applicationId}`, {
    auth: true,
    signal,
  });
}

export async function listOrgApplications(
  query = "page=1&limit=50",
  signal?: AbortSignal,
) {
  return apiList<ApplicationDto>(`/organization/applications?${query}`, {
    auth: true,
    signal,
  });
}

export async function getOrgApplication(applicationId: string, signal?: AbortSignal) {
  return apiData<ApplicationDto>(`/organization/applications/${applicationId}`, {
    auth: true,
    signal,
  });
}

export async function scheduleInterview(
  applicationId: string,
  body: {
    scheduledAt: string;
    mode: "IN_PERSON" | "PHONE" | "VIDEO";
    location?: string;
    notes?: string;
  },
) {
  return apiData<InterviewDto>(
    `/organization/applications/${applicationId}/interviews`,
    {
      method: "POST",
      auth: true,
      body,
    },
  );
}

export async function updateInterview(
  applicationId: string,
  interviewId: string,
  body: {
    status?: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
    scheduledAt?: string;
    mode?: "IN_PERSON" | "PHONE" | "VIDEO";
    location?: string | null;
    notes?: string | null;
    feedback?: string | null;
  },
) {
  return apiData<InterviewDto>(
    `/organization/applications/${applicationId}/interviews/${interviewId}`,
    {
      method: "PATCH",
      auth: true,
      body,
    },
  );
}

export async function setHiringOutcome(
  applicationId: string,
  body: {
    status: "SELECTED" | "REJECTED" | "JOINED" | "OFFER_DECLINED";
    offerDate?: string | null;
    joiningDate?: string | null;
    notes?: string | null;
  },
) {
  return apiData<HiringOutcomeDto>(
    `/organization/applications/${applicationId}/outcome`,
    {
      method: "PATCH",
      auth: true,
      body,
    },
  );
}
