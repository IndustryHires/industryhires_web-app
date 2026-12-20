"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { SideNavShell, type AppNavItem } from "@/components/app-shell";
import { getMyOrganization } from "@/lib/api/organizations";

export function OrgShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const type = orgQuery.data?.organization.type;
  const kind = (type ? type === "AGENCY" : user?.role === "AGENCY_MEMBER") ? "Agency" : "Company";

  const nav: AppNavItem[] = [
    { href: "/org", label: "Overview" },
    { href: "/org/jobs", label: "Jobs", group: "Hiring" },
    { href: "/org/applications", label: "Candidates", group: "Hiring" },
    { href: "/org/verification", label: "Verification", group: kind },
    { href: "/org/members", label: "Team", group: kind },
    { href: "/org/profile", label: `${kind} profile`, group: kind },
  ];

  return (
    <SideNavShell area={kind} nav={nav}>
      {children}
    </SideNavShell>
  );
}
