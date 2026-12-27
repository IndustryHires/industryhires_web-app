import {
  clearSession,
  getApiBaseUrl,
  readBrowserCookie,
  readSession,
  writeSession,
} from "@/lib/api/session";
import type { ApiEnvelope, ApiErrorBody, AuthSessionPayload } from "@/lib/api/types";

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** The API's own message when there is one, otherwise the given words. */
export function errorText(err: unknown, otherwise: string) {
  return err instanceof Error && err.message ? err.message : otherwise;
}

function formatApiErrorMessage(statusText: string, err: ApiErrorBody | null): string {
  const base = err?.error?.message || err?.message || statusText || "Request failed";
  const details = err?.error?.details;
  if (
    details &&
    typeof details === "object" &&
    "missing" in details &&
    Array.isArray((details as { missing: unknown }).missing)
  ) {
    const missing = (details as { missing: unknown[] }).missing.map(String).filter(Boolean);
    if (missing.length > 0) {
      return `${base}: ${missing.join(", ")}`;
    }
  }
  return base;
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  csrf?: boolean;
  /** Use this token instead of the one in the session. Needed before a session exists. */
  csrfToken?: string;
  signal?: AbortSignal;
  /** Skip one refresh retry (used by refresh itself). */
  skipRefresh?: boolean;
};

let refreshPromise: Promise<AuthSessionPayload | null> | null = null;

export async function refreshSession(): Promise<AuthSessionPayload | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const existing = readSession();
      const csrf = existing?.csrfToken || readBrowserCookie("ih_csrf") || undefined;
      const headers: Record<string, string> = {
        Accept: "application/json",
      };
      if (csrf) headers["x-csrf-token"] = csrf;

      const res = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers,
      });

      if (!res.ok) {
        clearSession();
        return null;
      }

      const json = (await res.json()) as ApiEnvelope<{
        accessToken: string;
        csrfToken: string;
        user: AuthSessionPayload["user"];
      }>;

      const session: AuthSessionPayload = {
        accessToken: json.data.accessToken,
        csrfToken: json.data.csrfToken,
        user: json.data.user,
      };
      writeSession(session);
      return session;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    auth = false,
    csrf = false,
    csrfToken,
    signal,
    skipRefresh = false,
  } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const session = readSession();
  if (auth && session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }
  const csrfHeader = csrfToken ?? (csrf ? session?.csrfToken : undefined);
  if (csrfHeader) headers["x-csrf-token"] = csrfHeader;

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    credentials: "include",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (res.status === 401 && auth && !skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, skipRefresh: true });
    }
  }

  const text = await res.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const err = json as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      formatApiErrorMessage(res.statusText, err),
      err?.error?.code,
      err?.error?.details,
    );
  }

  if (json && typeof json === "object" && "data" in json) {
    return json as T;
  }

  return { data: json } as T;
}

/** Authenticated binary download (e.g. PDF) with one refresh retry. */
export async function apiBlob(
  path: string,
  options: { signal?: AbortSignal; skipRefresh?: boolean } = {},
): Promise<{ blob: Blob; filename?: string }> {
  const headers: Record<string, string> = {};
  const session = readSession();
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    credentials: "include",
    headers,
    signal: options.signal,
  });

  if (res.status === 401 && !options.skipRefresh) {
    const refreshed = await refreshSession();
    if (refreshed) return apiBlob(path, { ...options, skipRefresh: true });
  }

  if (!res.ok) {
    let message = res.statusText || "Download failed";
    let code: string | undefined;
    try {
      const err = (await res.json()) as ApiErrorBody;
      message = err?.error?.message || err?.message || message;
      code = err?.error?.code;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, message, code);
  }

  const disposition = res.headers.get("content-disposition") ?? "";
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  return { blob: await res.blob(), filename: match?.[1] };
}

export async function apiData<T>(path: string, options?: RequestOptions): Promise<T> {
  const envelope = await apiRequest<ApiEnvelope<T>>(path, options);
  return envelope.data;
}

export async function apiList<T>(
  path: string,
  options?: RequestOptions,
): Promise<{ data: T[]; meta?: ApiEnvelope<T[]>["meta"] }> {
  const envelope = await apiRequest<ApiEnvelope<T[]>>(path, options);
  return { data: envelope.data, meta: envelope.meta };
}
