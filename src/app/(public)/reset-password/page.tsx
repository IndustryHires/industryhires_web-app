"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { resetPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type Values = z.infer<typeof schema>;

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (!token) {
    return (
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
            <h2 className="text-sm font-semibold text-text">Missing reset token</h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              This password reset link is incomplete or expired. Please request a fresh link.
            </p>
            <Button asChild size="sm" variant="secondary" className="mt-4">
              <Link href="/forgot-password">Request new link</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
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
            <h2 className="text-sm font-semibold text-text">Password updated</h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Your password has been reset and existing sessions were revoked. Sign in with your new password.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/login">Continue to sign in</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      await resetPassword(token, values.password);
      setDone(true);
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "This reset link may have expired. Request a new one.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          {serverError}
        </div>
      )}

      <Field
        label="New password"
        htmlFor="reset-password"
        hint="Minimum 8 characters."
        error={errors.password?.message}
        required
      >
        <TextInput
          id="reset-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </Field>

      <Field
        label="Confirm new password"
        htmlFor="reset-confirm"
        error={errors.confirmPassword?.message}
        required
      >
        <TextInput
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </Field>

      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        Update password
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your IndustryHires account."
    >
      <Suspense fallback={<div className="h-44 animate-pulse rounded-lg bg-subtle" />}>
        <ResetPasswordInner />
      </Suspense>
    </AuthShell>
  );
}
