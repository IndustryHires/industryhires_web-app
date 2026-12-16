"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { resendVerification, verifyEmail } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [state, setState] = useState<"verifying" | "verified" | "error">(
    token ? "verifying" : "error",
  );
  const [message, setMessage] = useState<string>(
    token
      ? "Verifying your email address…"
      : "No verification token was found in this link.",
  );
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmail(token)
      .then(() => {
        if (!active) return;
        setState("verified");
        setMessage("Your email address has been verified.");
      })
      .catch((err) => {
        if (!active) return;
        setState("error");
        setMessage(
          err instanceof ApiError
            ? err.message
            : "This verification link is invalid or has expired.",
        );
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleResend(e: React.FormEvent) {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResending(true);
    try {
      await resendVerification(resendEmail.trim());
      toast.success("Verification email requested. Please check your inbox.");
      setResendEmail("");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Unable to resend verification email.",
      );
    } finally {
      setResending(false);
    }
  }

  if (state === "verifying") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-subtle/60 p-5 text-sm text-text-secondary">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"
        />
        {message}
      </div>
    );
  }

  if (state === "verified") {
    return (
      <div className="rounded-xl border border-trust/30 bg-trust-soft/60 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle
            size={20}
            weight="fill"
            className="mt-0.5 shrink-0 text-trust"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-text">Email verified</h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              {message} You can now continue into your workspace.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div
        role="alert"
        className="rounded-xl border border-danger/30 bg-danger-soft/60 p-5"
      >
        <div className="flex items-start gap-3">
          <WarningCircle
            size={20}
            weight="fill"
            className="mt-0.5 shrink-0 text-danger"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-text">Verification unsuccessful</h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              {message}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleResend} className="space-y-3 rounded-xl border border-border bg-subtle/50 p-4">
        <h3 className="text-xs font-semibold text-text">
          Request a new verification link
        </h3>
        <Field label="Account email" htmlFor="resend-email" required>
          <TextInput
            id="resend-email"
            type="email"
            required
            placeholder="you@example.com"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" size="sm" variant="secondary" loading={resending}>
          Resend verification email
        </Button>
      </form>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Email verification"
      subtitle="Confirming your account email address for screening updates."
      footer={
        <p>
          <Link href="/login" className="font-semibold text-accent underline underline-offset-2">
            Return to sign in
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-36 animate-pulse rounded-lg bg-subtle" />}>
        <VerifyEmailInner />
      </Suspense>
    </AuthShell>
  );
}
