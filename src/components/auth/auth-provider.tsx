"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { logout as apiLogout, fetchMe } from "@/lib/api/auth";
import { refreshSession } from "@/lib/api/client";
import {
  clearSession,
  homeForRole,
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
      } else {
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

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (roles && !roles.includes(user.role)) {
      window.location.href = homePath;
    }
  }, [ready, user, roles, homePath]);

  if (!ready) {
    return <p className="text-mute">Checking session…</p>;
  }
  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
