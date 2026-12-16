"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle } from "@phosphor-icons/react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { forgotPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type Values = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      await forgotPassword(values.email);
      setSentTo(values.email);
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "Unable to request a password reset right now.",
      );
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your account email and we will send password reset instructions."
      footer={
        <p>
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-accent underline underline-offset-2">
            Back to sign in
          </Link>
        </p>
      }
    >
      {sentTo ? (
        <div className="rounded-xl border border-trust/30 bg-trust-soft/60 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle
              size={20}
              weight="fill"
              className="mt-0.5 shrink-0 text-trust"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-text">Check your inbox</h2>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                If an account exists for <strong className="text-text">{sentTo}</strong>,
                password reset instructions have been sent. Links expire after 1 hour.
              </p>
            </div>
          </div>
        </div>
      ) : (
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
            label="Email address"
            htmlFor="forgot-email"
            error={errors.email?.message}
            required
          >
            <TextInput
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
