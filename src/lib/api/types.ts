export type UserRole = "CANDIDATE" | "COMPANY_MEMBER" | "AGENCY_MEMBER" | "ADMIN";

export type UserStatus = "ACTIVE" | "DISABLED" | "PENDING_VERIFICATION";

export type ApiUser = {
  id: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt?: string | null;
  createdAt?: string;
};

export type ApiEnvelope<T> = {
  data: T;
  requestId?: string;
  meta?: { page: number; limit: number; total: number };
};

export type ApiErrorBody = {
  error?: { code?: string; message?: string; details?: unknown };
  message?: string;
};

export type AuthSessionPayload = {
  accessToken: string;
  csrfToken: string;
  user: ApiUser;
};

export type JobSearchStatus = "ACTIVELY_LOOKING" | "OPEN_TO_OPPORTUNITIES" | "NOT_LOOKING";

export type CurrentEmploymentStatus = "EMPLOYED" | "SERVING_NOTICE" | "IMMEDIATELY_AVAILABLE";

export type ImageContentType = "image/jpeg" | "image/png" | "image/webp";

export type PresignedUpload = { objectKey: string; uploadUrl: string };

export type RegisterCandidateInput = {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  currentCity?: string;
  preferredLocationIds?: string[];
  departmentId?: string;
  designation?: string;
  totalExperienceYears?: number;
  currentEmploymentStatus?: CurrentEmploymentStatus;
};

/** Shared by company and agency registration. */
export type RegisterOrganizationInput = {
  email: string;
  password: string;
  organizationName: string;
  contactPersonName: string;
  phone: string;
  hrEmail?: string;
  industryId?: string;
  industrialAreaId?: string;
  address?: string;
  website?: string;
  description?: string;
  businessDetails?: string;
};

export type TaxonomyItem = { id: string; name: string };

export type LocationItem = TaxonomyItem & {
  city?: string | null;
  district?: string | null;
  state?: string | null;
  country?: string | null;
};

export type TaxonomyBundle = {
  locations: LocationItem[];
  industries: TaxonomyItem[];
  departments: TaxonomyItem[];
  skills: TaxonomyItem[];
  qualifications: TaxonomyItem[];
};

export type PublicJob = {
  id: string;
  title: string;
  designation?: string | null;
  description?: string | null;
  status: string;
  publishedAt?: string | null;
  closingDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  openings?: number | null;
  experienceMinYears?: number | null;
  experienceMaxYears?: number | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryDisclosed?: boolean;
  employmentType?: string | null;
  shift?: string | null;
  clientCompanyName?: string | null;
  clientNamePublic?: boolean;
  agencyMandateConfirmed?: boolean;
  agencyMandateNotes?: string | null;
  genderRequirement?: string | null;
  genderRequirementNote?: string | null;
  /** Private contact fields: only returned to org users, never on public listings. */
  agencyContactPerson?: string | null;
  hrContactName?: string | null;
  hrContactPhone?: string | null;
  hrContactEmail?: string | null;
  moderationNotes?: string | null;
  locationId?: string | null;
  industryId?: string | null;
  departmentId?: string | null;
  location?: LocationItem | null;
  industry?: TaxonomyItem | null;
  department?: TaxonomyItem | null;
  organization?: {
    id: string;
    name: string;
    type?: string;
    verificationStatus?: string;
  } | null;
  skills?: { skill?: TaxonomyItem; skillId?: string }[];
  qualifications?: { qualification?: TaxonomyItem; qualificationId?: string }[];
};

export type NotificationDto = {
  id: string;
  userId: string;
  type:
    | "APPLICATION_UPDATE"
    | "JOB_MODERATION"
    | "ORG_VERIFICATION"
    | "INTERVIEW"
    | "PROFILE_REMINDER"
    | "VACANCY_CLOSING"
    | "SYSTEM";
  title: string;
  body: string;
  readAt?: string | null;
  meta?: Record<string, unknown> | null;
  createdAt: string;
};
