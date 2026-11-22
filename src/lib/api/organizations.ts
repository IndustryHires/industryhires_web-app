import { apiData } from "@/lib/api/client";

export type MyOrganization = {
  organization: {
    id: string;
    name: string;
    type: string;
    verificationStatus: string;
    address?: string | null;
    website?: string | null;
    industry?: { id: string; name: string } | null;
    industrialArea?: { id: string; name: string } | null;
  };
  membership: {
    id: string;
    role: string;
    status: string;
  };
};

export async function getMyOrganization(signal?: AbortSignal) {
  return apiData<MyOrganization>("/organizations/me", { auth: true, signal });
}
