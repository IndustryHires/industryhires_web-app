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

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  csrf?: boolean;
  signal?: AbortSignal;
  /** Skip one refresh retry (used by refresh itself). */
  skipRefresh?: boolean;
};

let refreshPromise: Promise<AuthSessionPayload | null> | null = null;

export async function refreshSession(): Promise<AuthSessionPayload | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const existing = readSession();
      const csrf =
        existing?.csrfToken || readBrowserCookie("ih_csrf") || undefined;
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

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    auth = false,
    csrf = false,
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
  if (csrf && session?.csrfToken) {
    headers["x-csrf-token"] = session.csrfToken;
  }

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
      err?.error?.message || err?.message || res.statusText || "Request failed",
      err?.error?.code,
    );
  }

  if (json && typeof json === "object" && "data" in json) {
    return json as T;
  }

  return { data: json } as T;
}

export async function apiData<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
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
