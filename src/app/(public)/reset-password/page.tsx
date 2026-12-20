import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  robots: { index: false },
  title: "Set a new password",
};

export default function Page() {
  return (
    <AuthShell title="Set a new password" subtitle="Use it the next time you sign in.">
      <Suspense fallback={<div className="h-56 animate-pulse rounded-lg bg-subtle" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
