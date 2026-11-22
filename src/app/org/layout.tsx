import { RequireAuth } from "@/components/auth/auth-provider";
import { AppShell } from "@/components/app-shell";

const nav = [
  { href: "/org", label: "Home" },
  { href: "/org/jobs", label: "Jobs" },
  { href: "/org/applications", label: "Released apps" },
];

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["COMPANY_MEMBER", "AGENCY_MEMBER"]}>
      <AppShell area="Employer" nav={nav}>
        {children}
      </AppShell>
    </RequireAuth>
  );
}
