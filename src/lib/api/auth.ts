import { apiData } from "@/lib/api/client";
import { clearSession, writeSession } from "@/lib/api/session";
import type {
  ApiUser,
  AuthSessionPayload,
  RegisterCandidateInput,
  RegisterOrganizationInput,
} from "@/lib/api/types";

type LoginResult = {
  accessToken: string;
  csrfToken: string;
  user: ApiUser;
};

export async function login(email: string, password: string) {
  // The API refuses a login without a CSRF token, and a visitor does not have one yet.
  const { csrfToken } = await apiData<{ csrfToken: string }>("/auth/csrf");
  const data = await apiData<LoginResult>("/auth/login", {
    method: "POST",
    body: { email, password },
    csrfToken,
  });
  const session: AuthSessionPayload = {
    accessToken: data.accessToken,
    csrfToken: data.csrfToken,
    user: data.user,
  };
  writeSession(session);
  return session;
}

export async function registerCandidate(input: RegisterCandidateInput) {
  return apiData<{ user: ApiUser }>("/auth/register/candidate", {
    method: "POST",
    body: input,
  });
}

export async function registerCompany(input: RegisterOrganizationInput) {
  return apiData<{ user: ApiUser; organizationId: string }>("/auth/register/company", {
    method: "POST",
    body: input,
  });
}

export async function registerAgency(input: RegisterOrganizationInput) {
  return apiData<{ user: ApiUser; organizationId: string }>("/auth/register/agency", {
    method: "POST",
    body: input,
  });
}

export async function logout() {
  try {
    await apiData<{ message: string }>("/auth/logout", {
      method: "POST",
      auth: true,
      csrf: true,
    });
  } catch {
    // Still clear local session if server logout fails.
  } finally {
    clearSession();
  }
}

export async function fetchMe() {
  return apiData<ApiUser>("/auth/me", { auth: true });
}

export async function forgotPassword(email: string) {
  return apiData<{ sent: boolean }>("/auth/password/forgot", {
    method: "POST",
    body: { email },
  });
}

export async function resetPassword(token: string, password: string) {
  return apiData<{ reset: boolean }>("/auth/password/reset", {
    method: "POST",
    body: { token, password },
  });
}

export async function verifyEmail(token: string) {
  return apiData<{ verified: boolean }>("/auth/email/verify", {
    method: "POST",
    body: { token },
  });
}

export async function resendVerification(email: string) {
  return apiData<{ sent: boolean }>("/auth/email/resend", {
    method: "POST",
    body: { email },
  });
}
