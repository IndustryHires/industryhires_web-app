import { RequireAuth } from "@/components/auth/auth-provider";
import { AppShell, type AppNavItem } from "@/components/app-shell";

const nav: AppNavItem[] = [
  { href: "/admin", label: "Operations Overview", icon: "home", group: "Operations" },
  { href: "/admin/organizations", label: "Organizations", icon: "org", group: "Operations" },
  { href: "/admin/jobs", label: "Job Moderation", icon: "jobs", group: "Operations" },
  { href: "/admin/screening", label: "Screening Queue", icon: "screening", group: "Operations" },
  { href: "/admin/candidates", label: "Candidates", icon: "candidates", group: "Operations" },
  { href: "/admin/hiring", label: "Hiring Feedback", icon: "hiring", group: "Operations" },
  { href: "/admin/deletion-requests", label: "Deletion Requests", icon: "deletion", group: "Operations" },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: "audit", group: "Operations" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <AppShell area="Admin" nav={nav} variant="basalt-rail">
        {children}
      </AppShell>
    </RequireAuth>
  );
}
