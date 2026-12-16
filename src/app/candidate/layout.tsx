import { RequireAuth } from "@/components/auth/auth-provider";
import { AppShell, type AppNavItem } from "@/components/app-shell";

const nav: AppNavItem[] = [
  { href: "/candidate", label: "Overview", icon: "home" },
  { href: "/candidate/applications", label: "Applications", shortLabel: "Apps", icon: "applications" },
  { href: "/candidate/resumes", label: "Resume Library", shortLabel: "Resumes", icon: "resumes" },
  { href: "/candidate/profile", label: "Profile", icon: "profile" },
  { href: "/jobs", label: "Open Roles", shortLabel: "Roles", icon: "browse" },
];

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["CANDIDATE"]}>
      <AppShell area="Candidate" nav={nav} variant="horizontal">
        {children}
      </AppShell>
    </RequireAuth>
  );
}
