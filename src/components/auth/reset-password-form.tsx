"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormError, PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/page";
import { resetPassword } from "@/lib/api/auth";
import { errorText } from "@/lib/api/client";

const schema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "Use 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Type the new password again."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords are not the same.",
  });
type Values = z.infer<typeof schema>;

export function ResetPasswordForm() {
  const token = useSearchParams().get("token")?.trim() ?? "";
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (!token) {
    return (
      <div role="alert">
        <Notice
          tone="danger"
          title="Missing reset token"
          action={
            <Button asChild>
              <Link href="/forgot-password">Get a new link</Link>
            </Button>
          }
        >
          Part of the link is missing. Open it again from the email, or ask for a new one.
        </Notice>
      </div>
    );
  }

  if (done) {
    return (
      <div role="status">
        <Notice
          tone="trust"
          title="Your password is changed"
          action={
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          }
        >
          We signed you out on every device. Sign in with the new password.
        </Notice>
      </div>
    );
  }

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      await resetPassword(token, values.password);
      setDone(true);
    } catch (err) {
      setServerError(errorText(err, "This link may have expired. Ask for a new one."));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormError message={serverError} />
      <Field
        label="New password"
        htmlFor="reset-password"
        hint="At least 8 characters."
        error={errors.password?.message}
        required
      >
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </Field>
      <Field
        label="New password again"
        htmlFor="reset-confirm"
        error={errors.confirmPassword?.message}
        required
      >
        <PasswordInput
          id="reset-confirm"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </Field>
      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        Save new password
      </Button>
    </form>
  );
}
