import type { ApiUser, AuthSessionPayload } from "@/lib/api/types";

const ACCESS_KEY = "ih_access_token";
const CSRF_KEY = "ih_csrf_token";
const USER_KEY = "ih_user";

export function getApiBaseUrl() {
  // Browser: same-origin rewrite (/api/v1 → API).
  if (typeof window !== "undefined") {
    const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (!base) throw new Error("NEXT_PUBLIC_API_URL is not set");
    return base;
  }
  // Server components / SSR: talk to the API directly.
  const target =
    process.env.API_PROXY_TARGET?.replace(/\/$/, "") || "http://localhost:5000";
  return `${target}/api/v1`;
}

export function readSession(): AuthSessionPayload | null {
  if (typeof window === "undefined") return null;
  const accessToken = sessionStorage.getItem(ACCESS_KEY);
  const csrfToken = sessionStorage.getItem(CSRF_KEY);
  const rawUser = sessionStorage.getItem(USER_KEY);
  if (!accessToken || !csrfToken || !rawUser) return null;
  try {
    return { accessToken, csrfToken, user: JSON.parse(rawUser) as ApiUser };
  } catch {
    return null;
  }
}

export function writeSession(session: AuthSessionPayload) {
  sessionStorage.setItem(ACCESS_KEY, session.accessToken);
  sessionStorage.setItem(CSRF_KEY, session.csrfToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSession() {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(CSRF_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function homeForRole(role: ApiUser["role"]) {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "COMPANY_MEMBER":
    case "AGENCY_MEMBER":
      return "/org";
    default:
      return "/candidate";
  }
}

/** Read non-HttpOnly cookie (same-origin via Next rewrite). */
export function readBrowserCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}
