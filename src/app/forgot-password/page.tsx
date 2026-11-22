"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { forgotPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    setPending(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send reset email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Reset password"
      description="We’ll email a reset link if that address has an IndustryHires account."
    >
      {sent ? (
        <div className="rounded-[4px] border-2 border-trust bg-paper-elevated p-5 shadow-hard-sm">
          <h2 className="font-display text-xl font-bold">Check your inbox</h2>
          <p className="mt-2 text-sm text-mute">
            If an account exists, the reset email is on its way (or queued until Resend is
            configured on the API).
          </p>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Email" htmlFor="email">
            <TextInput id="email" name="email" type="email" required autoComplete="email" />
          </Field>
          {error ? (
            <p className="text-sm font-medium text-danger" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-sm">
        <Link href="/login" className="font-semibold underline-offset-4 hover:underline">
          ← Back to log in
        </Link>
      </p>
    </AuthShell>
  );
}
