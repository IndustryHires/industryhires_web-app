import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address. We will send you a link to set a new password."
      footer={
        <p>
          Remembered it?{" "}
          <Link href="/login" className="link">
            Back to sign in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
