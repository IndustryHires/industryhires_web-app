import { RequireAuth } from "@/components/auth/auth-provider";
import { AppShell } from "@/components/app-shell";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/organizations", label: "Organisations" },
  { href: "/admin/jobs", label: "Job review" },
  { href: "/admin/screening", label: "Screening" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <AppShell area="Admin" nav={nav}>
        {children}
      </AppShell>
    </RequireAuth>
  );
}
