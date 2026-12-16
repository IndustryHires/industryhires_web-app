"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { logout as apiLogout, fetchMe } from "@/lib/api/auth";
import { refreshSession } from "@/lib/api/client";
import {
  clearSession,
  homeForRole,
  readBrowserCookie,
  readSession,
  writeSession,
} from "@/lib/api/session";
import type { ApiUser, AuthSessionPayload } from "@/lib/api/types";

type AuthContextValue = {
  user: ApiUser | null;
  ready: boolean;
  setSession: (session: AuthSessionPayload) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  homePath: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [ready, setReady] = useState(false);

  const setSession = useCallback((session: AuthSessionPayload) => {
    writeSession(session);
    setUser(session.user);
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await fetchMe();
    const session = readSession();
    if (session) writeSession({ ...session, user: me });
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const existing = readSession();
      if (existing) {
        if (!cancelled) setUser(existing.user);
        try {
          const me = await fetchMe();
          if (!cancelled) {
            writeSession({ ...existing, user: me });
            setUser(me);
          }
        } catch {
          const refreshed = await refreshSession();
          if (!cancelled) {
            if (refreshed) setUser(refreshed.user);
            else {
              clearSession();
              setUser(null);
            }
          }
        }
      } else if (readBrowserCookie("ih_csrf")) {
        // Only attempt silent refresh when an active CSRF session cookie is present.
        const refreshed = await refreshSession();
        if (!cancelled && refreshed) setUser(refreshed.user);
      }
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      setSession,
      refreshUser,
      logout,
      homePath: user ? homeForRole(user.role) : "/login",
    }),
    [user, ready, setSession, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function RequireAuth({
  roles,
  children,
}: {
  roles?: ApiUser["role"][];
  children: React.ReactNode;
}) {
  const { user, ready, homePath } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      const next = pathname && pathname !== "/login" ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
      return;
    }
    if (roles && !roles.includes(user.role)) {
      router.replace(homePath);
    }
  }, [ready, user, roles, homePath, router, pathname]);

  const authorized =
    ready && Boolean(user) && (!roles || roles.includes(user.role));

  // After the session resolves, redirect targets render nothing.
  if (ready && !authorized) return null;

  // Keep `children` in the tree while verifying so Next.js Instant can validate
  // the page segment. Hide them until auth is confirmed to avoid a flash.
  return (
    <>
      {!ready && (
        <div
          className="flex min-h-[40vh] items-center justify-center p-8"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3 text-sm text-muted-fg">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"
            />
            Verifying session…
          </div>
        </div>
      )}
      <div hidden={!ready} aria-hidden={!ready}>
        {children}
      </div>
    </>
  );
}
