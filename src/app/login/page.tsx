"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { login } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      const session = await login(values.email, values.password);
      setSession(session);
      toast.success("Signed in successfully.");
      const next = safeNextPath(searchParams.get("next"));
      router.replace(next ?? homeForRole(session.user.role));
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in right now. Please try again.",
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
        <div className="relative">
          <TextInput
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="pr-10"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg hover:text-text cursor-pointer"
          >
            {showPassword ? (
              <EyeSlash size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </Field>

      <div className="flex items-center justify-end">
        <Link
          href="/forgot-password"
          className="text-xs font-medium text-accent hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        Sign in
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in to IndustryHires"
      subtitle="Access your candidate, employer, agency, or admin workspace."
      footer={
        <p>
          New to IndustryHires?{" "}
          <Link href="/register" className="font-semibold text-accent underline underline-offset-2">
            Create an account
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-56 animate-pulse rounded-lg bg-subtle" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
