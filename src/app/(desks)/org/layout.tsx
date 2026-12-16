"use client";

import { useQuery } from "@tanstack/react-query";
import { RequireAuth, useAuth } from "@/components/auth/auth-provider";
import { AppShell, type AppNavItem } from "@/components/app-shell";
import { getMyOrganization } from "@/lib/api/organizations";

function buildNav(isAgency: boolean): AppNavItem[] {
  const kind = isAgency ? "Agency" : "Company";
  return [
    { href: "/org", label: `${kind} dashboard`, shortLabel: "Dashboard", icon: "home", group: "Workspace" },
    { href: "/org/jobs", label: "Jobs", icon: "jobs", group: "Workspace" },
    {
      href: "/org/applications",
      label: "Released Candidates",
      icon: "applications",
      group: "Workspace",
    },
    {
      href: "/org/verification",
      label: `${kind} Verification`,
      icon: "verification",
      group: "Organization",
    },
    {
      href: "/org/members",
      label: "Team Members",
      icon: "members",
      group: "Organization",
    },
    {
      href: "/org/profile",
      label: `${kind} Profile`,
      icon: "org",
      group: "Organization",
    },
  ];
}

function OrgShell({ children }: { children: React.ReactNode }) {
  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const { user } = useAuth();
  const orgType = orgQuery.data?.organization.type;
  const isAgency = orgType ? orgType === "AGENCY" : user?.role === "AGENCY_MEMBER";

  return (
    <AppShell
      area={isAgency ? "Agency" : "Company"}
      nav={buildNav(isAgency)}
      variant="sand-sidebar"
    >
      {children}
    </AppShell>
  );
}

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["COMPANY_MEMBER", "AGENCY_MEMBER"]}>
      <OrgShell>{children}</OrgShell>
    </RequireAuth>
  );
}
