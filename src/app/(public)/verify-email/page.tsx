import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";

export const metadata: Metadata = {
  robots: { index: false },
  title: "Confirm your email",
};

export default function Page() {
  return (
    <AuthShell
      title="Confirm your email"
      subtitle="We check that the address is yours, so you get updates about your account."
    >
      <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-subtle" />}>
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}
