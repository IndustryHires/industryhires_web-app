export type UserRole =
  | "CANDIDATE"
  | "COMPANY_MEMBER"
  | "AGENCY_MEMBER"
  | "ADMIN";

export type UserStatus = "ACTIVE" | "DISABLED";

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
  error?: { code?: string; message?: string };
  message?: string;
};

export type AuthSessionPayload = {
  accessToken: string;
  csrfToken: string;
  user: ApiUser;
};

export type TaxonomyBundle = {
  locations: { id: string; name: string }[];
  industries: { id: string; name: string }[];
  departments: { id: string; name: string }[];
  skills: { id: string; name: string }[];
  qualifications: { id: string; name: string }[];
};

export type PublicJob = {
  id: string;
  title: string;
  designation?: string | null;
  description?: string | null;
  status: string;
  publishedAt?: string | null;
  closingDate?: string | null;
  experienceMin?: number | null;
  experienceMax?: number | null;
  employmentType?: string | null;
  location?: { id: string; name: string } | null;
  industry?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  organization?: {
    id: string;
    name: string;
    type?: string;
    verificationStatus?: string;
  } | null;
  skills?: { skill?: { id: string; name: string } }[];
  qualifications?: { qualification?: { id: string; name: string } }[];
};
