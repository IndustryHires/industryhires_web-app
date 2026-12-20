"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormError } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { Notice } from "@/components/ui/page";
import { forgotPassword } from "@/lib/api/auth";
import { errorText } from "@/lib/api/client";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});
type Values = z.infer<typeof schema>;

export function ForgotPasswordForm() {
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
      setServerError(errorText(err, "We could not send the email. Please try again."));
    }
  }

  if (sentTo) {
    return (
      <div role="status">
        <Notice tone="trust" title="Check your inbox">
          If an account exists for <strong className="break-all">{sentTo}</strong>, password reset
          instructions have been sent. The link works for 1 hour.
        </Notice>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormError message={serverError} />
      <Field label="Email address" htmlFor="forgot-email" error={errors.email?.message} required>
        <TextInput
          id="forgot-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </Field>
      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        Send reset link
      </Button>
    </form>
  );
}
