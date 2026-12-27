import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create an account" };

export default function Page() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Free for job seekers. Companies and agencies can post jobs after we check them."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="link">
            Sign in
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-svh animate-pulse rounded-lg bg-subtle" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
