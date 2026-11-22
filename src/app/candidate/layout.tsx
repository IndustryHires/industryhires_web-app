import { RequireAuth } from "@/components/auth/auth-provider";
import { AppShell } from "@/components/app-shell";

const nav = [
  { href: "/candidate", label: "Home" },
  { href: "/candidate/profile", label: "Profile" },
  { href: "/candidate/resumes", label: "Resumes" },
  { href: "/candidate/applications", label: "Applications" },
  { href: "/jobs", label: "Browse jobs" },
];

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["CANDIDATE"]}>
      <AppShell area="Candidate" nav={nav}>
        {children}
      </AppShell>
    </RequireAuth>
  );
}
