import { apiData } from "@/lib/api/client";
import { uploadImageWithPresign } from "@/lib/api/uploads";
import type {
  ImageContentType,
  PresignedUpload,
  TaxonomyItem,
} from "@/lib/api/types";

export type OrgVerificationRecord = {
  id: string;
  organizationId: string;
  status: string;
  documentKey?: string | null;
  notes?: string | null;
  reviewerId?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
};

export type MyOrganization = {
  organization: {
    id: string;
    name: string;
    type: "COMPANY" | "AGENCY" | string;
    verificationStatus: string;
    address?: string | null;
    description?: string | null;
    website?: string | null;
    contactPersonName?: string | null;
    hrEmail?: string | null;
    businessDetails?: string | null;
    logoKey?: string | null;
    industryId?: string | null;
    industrialAreaId?: string | null;
    industry?: TaxonomyItem | null;
    industrialArea?: TaxonomyItem | null;
    verifications?: OrgVerificationRecord[];
  };
  /** Short-lived signed GET URL for the logo (≈1 h); null when no logo is set. */
  logoUrl?: string | null;
  membership: {
    id: string;
    role: "OWNER" | "ADMIN" | "RECRUITER" | string;
    status: string;
  };
};

export type OrgMemberDto = {
  id: string;
  organizationId: string;
  userId: string;
  role: "OWNER" | "ADMIN" | "RECRUITER" | string;
  status: "ACTIVE" | "INVITED" | "DISABLED" | string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    role: string;
    status: string;
  };
};

export async function getMyOrganization(signal?: AbortSignal) {
  return apiData<MyOrganization>("/organizations/me", { auth: true, signal });
}

export type UpdateOrganizationInput = {
  name?: string;
  address?: string | null;
  description?: string | null;
  website?: string | null;
  industryId?: string | null;
  industrialAreaId?: string | null;
  contactPersonName?: string | null;
  hrEmail?: string | null;
  businessDetails?: string | null;
};

export async function updateMyOrganization(body: UpdateOrganizationInput) {
  return apiData<MyOrganization["organization"]>("/organizations/me", {
    method: "PATCH",
    auth: true,
    body,
  });
}

export async function presignOrgLogo(input: {
  fileName: string;
  contentType: ImageContentType;
  sizeBytes: number;
}) {
  return apiData<PresignedUpload>("/organizations/me/logo/presign", {
    method: "POST",
    auth: true,
    body: input,
  });
}

export async function confirmOrgLogo(objectKey: string) {
  return apiData<MyOrganization["organization"] & { logoUrl: string }>(
    "/organizations/me/logo/confirm",
    {
      method: "POST",
      auth: true,
      body: { objectKey },
    },
  );
}

/** presign → PUT → confirm. Resolves with the updated organization and a signed logo URL. */
export function uploadOrgLogo(file: File) {
  return uploadImageWithPresign(file, {
    presign: presignOrgLogo,
    confirm: confirmOrgLogo,
  });
}

export async function presignVerificationDoc(input: {
  fileName: string;
  contentType: "application/pdf" | "image/jpeg" | "image/png";
  sizeBytes: number;
}) {
  return apiData<{ objectKey: string; uploadUrl: string }>(
    "/organizations/me/verification/presign",
    {
      method: "POST",
      auth: true,
      body: input,
    },
  );
}

export async function uploadVerificationDocument(file: File) {
  const allowed = ["application/pdf", "image/jpeg", "image/png"] as const;
  const contentType = allowed.includes(file.type as (typeof allowed)[number])
    ? (file.type as (typeof allowed)[number])
    : "application/pdf";

  const presign = await presignVerificationDoc({
    fileName: file.name,
    contentType,
    sizeBytes: file.size,
  });

  const put = await fetch(presign.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": contentType },
  });
  if (!put.ok) {
    throw new Error(`Verification document upload failed (${put.status})`);
  }
  return presign.objectKey;
}

export async function submitOrgVerification(body: {
  documentKey?: string;
  notes?: string;
}) {
  return apiData<OrgVerificationRecord>("/organizations/me/verification", {
    method: "POST",
    auth: true,
    body,
  });
}

export async function listOrgMembers(signal?: AbortSignal) {
  return apiData<OrgMemberDto[]>("/organizations/me/members", {
    auth: true,
    signal,
  });
}

export async function addOrgMember(body: {
  email: string;
  role: "ADMIN" | "RECRUITER";
}) {
  return apiData<OrgMemberDto>("/organizations/me/members", {
    method: "POST",
    auth: true,
    body,
  });
}

export async function updateOrgMember(
  memberId: string,
  body: { role?: "ADMIN" | "RECRUITER"; status?: "ACTIVE" | "DISABLED" },
) {
  return apiData<OrgMemberDto>(`/organizations/me/members/${memberId}`, {
    method: "PATCH",
    auth: true,
    body,
  });
}

export async function removeOrgMember(memberId: string) {
  return apiData<{ message?: string }>(`/organizations/me/members/${memberId}`, {
    method: "DELETE",
    auth: true,
  });
}
