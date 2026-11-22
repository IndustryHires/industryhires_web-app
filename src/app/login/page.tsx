"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { login } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { homeForRole } from "@/lib/api/session";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Enter email and password.");
      return;
    }
    setPending(true);
    try {
      const session = await login(email.trim(), password);
      setSession(session);
      router.push(homeForRole(session.user.role));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not sign in. Is the API running?",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Log in"
      description="Candidates, employers and admins use the same door — we route you by account."
    >
      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <Field label="Email" htmlFor="email">
          <TextInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@plantmail.in"
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <TextInput
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>
        {error ? (
          <p className="text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <div className="mt-6 space-y-2 text-sm">
        <p>
          <Link
            href="/forgot-password"
            className="font-semibold underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </p>
        <p className="text-mute">
          New here?{" "}
          <Link
            href="/register"
            className="font-semibold text-ink underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
        <p className="pt-2 text-xs text-mute">
          Seed admin: <code>admin@industryhires.local</code> (password from API seed).
        </p>
      </div>
    </AuthShell>
  );
}
