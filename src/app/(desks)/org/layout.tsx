import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/auth-provider";
import { OrgShell } from "@/components/org/org-shell";

export const metadata: Metadata = { title: "Hiring dashboard", robots: { index: false } };

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["COMPANY_MEMBER", "AGENCY_MEMBER"]}>
      <OrgShell>{children}</OrgShell>
    </RequireAuth>
  );
}
