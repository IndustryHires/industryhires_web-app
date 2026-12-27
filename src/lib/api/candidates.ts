import { apiData } from "@/lib/api/client";
import { uploadImageWithPresign } from "@/lib/api/uploads";
import type {
  CurrentEmploymentStatus,
  ImageContentType,
  JobSearchStatus,
  PresignedUpload,
  TaxonomyItem,
} from "@/lib/api/types";

export type CandidateProfileDto = {
  id: string;
  fullName: string;
  /** Read-only login email and editable phone (stored on the user record). */
  user?: { email: string; phone?: string | null } | null;
  currentCity?: string | null;
  preferredLocationIds?: string[];
  departmentId?: string | null;
  qualificationId?: string | null;
  designation?: string | null;
  specialization?: string | null;
  totalExperienceYears?: string | number | null;
  industrialExperienceYears?: string | number | null;
  currentCompany?: string | null;
  currentEmploymentStatus?: CurrentEmploymentStatus | string | null;
  currentSalary?: number | null;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  noticePeriodDays?: number | null;
  jobSearchStatus?: JobSearchStatus | null;
  /** Set when our team has checked the profile. */
  profileVerifiedAt?: string | null;
  updatedAt?: string;
  profilePhotoKey?: string | null;
  /** Short-lived signed GET URL for the profile photo. */
  profilePhotoUrl?: string | null;
  department?: TaxonomyItem | null;
  qualification?: TaxonomyItem | null;
  skills?: { skill?: TaxonomyItem; skillId?: string }[];
};

export type UpdateCandidateProfileInput = {
  fullName?: string;
  phone?: string | null;
  currentCity?: string | null;
  preferredLocationIds?: string[];
  departmentId?: string | null;
  designation?: string | null;
  totalExperienceYears?: number | null;
  industrialExperienceYears?: number | null;
  currentCompany?: string | null;
  currentEmploymentStatus?: CurrentEmploymentStatus | null;
  qualificationId?: string | null;
  specialization?: string | null;
  currentSalary?: number | null;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  noticePeriodDays?: number | null;
  jobSearchStatus?: JobSearchStatus | null;
  skillIds?: string[];
};

export type CandidatePreferencesDto = {
  preferredLocationIds: string[];
  jobSearchStatus?: JobSearchStatus | null;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  noticePeriodDays?: number | null;
};

export type ProfilePhotoConfirmation = {
  profilePhotoKey: string;
  /** Short-lived signed GET URL (≈2 min). */
  url: string;
  expiresInSeconds: number;
};

export type AccountDeletionRequestDto = {
  id: string;
  status: string;
  reason?: string | null;
  createdAt?: string;
};

export async function getMyCandidateProfile(signal?: AbortSignal) {
  return apiData<CandidateProfileDto>("/candidates/me", { auth: true, signal });
}

export async function updateMyCandidateProfile(body: UpdateCandidateProfileInput) {
  return apiData<CandidateProfileDto>("/candidates/me", {
    method: "PATCH",
    auth: true,
    body,
  });
}

export async function getMyCandidatePreferences(signal?: AbortSignal) {
  return apiData<CandidatePreferencesDto>("/candidates/me/preferences", {
    auth: true,
    signal,
  });
}

export async function updateMyCandidatePreferences(body: Partial<CandidatePreferencesDto>) {
  return apiData<CandidatePreferencesDto>("/candidates/me/preferences", {
    method: "PATCH",
    auth: true,
    body,
  });
}

export async function presignProfilePhoto(input: {
  fileName: string;
  contentType: ImageContentType;
  sizeBytes: number;
}) {
  return apiData<PresignedUpload>("/candidates/me/profile-photo/presign", {
    method: "POST",
    auth: true,
    body: input,
  });
}

export async function confirmProfilePhoto(objectKey: string) {
  return apiData<ProfilePhotoConfirmation>("/candidates/me/profile-photo/confirm", {
    method: "POST",
    auth: true,
    body: { objectKey },
  });
}

/** presign → PUT → confirm. Returns the confirmed key and a short-lived preview URL. */
export function uploadProfilePhoto(file: File) {
  return uploadImageWithPresign(file, {
    presign: presignProfilePhoto,
    confirm: confirmProfilePhoto,
  });
}

export async function requestAccountDeletion(reason?: string) {
  return apiData<AccountDeletionRequestDto>("/candidates/me/account-deletion-request", {
    method: "POST",
    auth: true,
    body: reason ? { reason } : {},
  });
}

export async function withdrawConsent(purpose?: string) {
  return apiData<{ withdrawn: number }>("/candidates/me/consent/withdraw", {
    method: "POST",
    auth: true,
    body: purpose ? { purpose } : {},
  });
}
