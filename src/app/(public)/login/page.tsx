import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <AuthShell
      title="Sign in to Vacenco"
      subtitle="For job seekers, companies and agencies."
      footer={
        <p>
          New here?{" "}
          <Link href="/register" className="link">
            Create an account
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-subtle" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
