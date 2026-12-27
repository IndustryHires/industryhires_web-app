import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/auth-provider";
import { TopNavShell, type AppNavItem } from "@/components/app-shell";

export const metadata: Metadata = { title: "My dashboard", robots: { index: false } };

const nav: AppNavItem[] = [
  { href: "/candidate", label: "Overview" },
  { href: "/candidate/applications", label: "Applications" },
  { href: "/candidate/resumes", label: "Resumes" },
  { href: "/candidate/profile", label: "Profile" },
  { href: "/jobs", label: "Find jobs" },
];

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["CANDIDATE"]}>
      <TopNavShell nav={nav}>{children}</TopNavShell>
    </RequireAuth>
  );
}
