"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { FormError, PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { Notice } from "@/components/ui/page";
import { login, resendVerification } from "@/lib/api/auth";
import { ApiError, errorText } from "@/lib/api/client";
import { homeForRole } from "@/lib/api/session";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

function safeNextPath(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  // Set after sign-up (?verify=sent) or when the API refuses an unverified account.
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(() =>
    searchParams.get("verify") === "sent" ? searchParams.get("email") : null,
  );
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: unverifiedEmail ?? "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      const session = await login(values.email, values.password);
      setSession(session);
      toast.success("You are signed in.");
      const next = safeNextPath(searchParams.get("next"));
      router.replace(next ?? homeForRole(session.user.role));
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && /verif/i.test(err.message)) {
        setUnverifiedEmail(values.email);
        return;
      }
      setServerError(errorText(err, "Unable to sign in right now. Please try again."));
    }
  }

  async function handleResend() {
    if (!unverifiedEmail) return;
    setResending(true);
    try {
      await resendVerification(unverifiedEmail);
      toast.success("We sent the email again.");
    } catch (err) {
      toast.error(errorText(err, "We could not send the email. Please try again."));
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {unverifiedEmail && (
        <Notice
          tone="warn"
          title="Check your email"
          action={
            <Button type="button" variant="secondary" loading={resending} onClick={handleResend}>
              Send the email again
            </Button>
          }
        >
          Open the link we sent to {unverifiedEmail} to confirm your account, then sign in.
        </Notice>
      )}
      <FormError message={serverError} />

      <Field label="Email address" htmlFor="login-email" error={errors.email?.message} required>
        <TextInput
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </Field>

      <Field label="Password" htmlFor="login-password" error={errors.password?.message} required>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
      </Field>

      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        Sign in
      </Button>
      <p>
        <Link href="/forgot-password" className="link">
          I forgot my password
        </Link>
      </p>
    </form>
  );
}
