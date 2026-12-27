import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/auth-provider";
import { SideNavShell, type AppNavItem } from "@/components/app-shell";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const nav: AppNavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/screening", label: "Screening", group: "To review" },
  { href: "/admin/jobs", label: "Jobs", group: "To review" },
  { href: "/admin/organizations", label: "Companies and agencies", group: "To review" },
  { href: "/admin/deletion-requests", label: "Deletion requests", group: "To review" },
  { href: "/admin/candidates", label: "Candidates", group: "Records" },
  { href: "/admin/hiring", label: "Hiring results", group: "Records" },
  { href: "/admin/audit-logs", label: "Audit log", group: "Records" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <SideNavShell area="Admin" nav={nav}>
        {children}
      </SideNavShell>
    </RequireAuth>
  );
}
