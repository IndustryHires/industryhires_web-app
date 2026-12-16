"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "@phosphor-icons/react";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getAdminDashboard,
  listAdminAuditLogs,
  listAdminJobs,
  listAdminOrganizations,
} from "@/lib/api/admin";
import { formatDateTime } from "@/lib/jobs-format";

export default function AdminDashboardPage() {
  const dashQuery = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: ({ signal }) => getAdminDashboard(signal),
  });
  const pendingOrgsQuery = useQuery({
    queryKey: ["admin", "orgs", "PENDING", 1],
    queryFn: ({ signal }) =>
      listAdminOrganizations("page=1&limit=5&verificationStatus=PENDING", signal),
  });
  const pendingJobsQuery = useQuery({
    queryKey: ["admin", "jobs", "PENDING_REVIEW", 1],
    queryFn: ({ signal }) =>
      listAdminJobs("page=1&limit=5&status=PENDING_REVIEW", signal),
  });
  const auditQuery = useQuery({
    queryKey: ["admin", "audit-logs", 1],
    queryFn: ({ signal }) => listAdminAuditLogs("page=1&limit=6", signal),
  });

  if (dashQuery.isLoading) return <ListSkeleton rows={3} />;
  if (dashQuery.isError || !dashQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load admin operations overview."
        onRetry={() => dashQuery.refetch()}
      />
    );
  }

  const d = dashQuery.data;
  const pendingOrgs = pendingOrgsQuery.data?.data ?? [];
  const pendingJobs = pendingJobsQuery.data?.data ?? [];
  const audits = auditQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Operations Overview
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Triage organization verifications, moderate new roles, screen applicants, and monitor platform audit logs.
        </p>
      </div>

      {/* Quick links */}
      <nav
        aria-label="Quick links"
        className="flex flex-wrap gap-2 rounded-xl border border-border bg-surface p-3 shadow-card"
      >
        {[
          {
            href: "/admin/organizations",
            label: "Org verifications",
            count: d.pendingOrgs,
          },
          { href: "/admin/jobs", label: "Job moderation", count: d.pendingJobs },
          {
            href: "/admin/screening",
            label: "Screening queue",
            count: d.applicationsPendingScreening,
          },
          { href: "/admin/candidates", label: "Candidates" },
          { href: "/admin/hiring", label: "Hiring feedback" },
          { href: "/admin/deletion-requests", label: "Deletion requests" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex items-center gap-2 rounded-md border border-border-strong/75 bg-elevated px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent"
          >
            {l.label}
            {l.count != null && l.count > 0 && (
              <span className="rounded-full bg-warn-soft px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-warn">
                {l.count}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Candidates"
          value={d.totalCandidates}
          hint="Registered profiles"
          href="/admin/candidates"
        />
        <StatCard
          label="Active Candidates"
          value={d.activeCandidates}
          hint="Accounts in good standing"
          tone="trust"
          href="/admin/candidates"
        />
        <StatCard
          label="Total Companies"
          value={d.totalCompanies}
          hint="Employer organizations"
          href="/admin/organizations"
        />
        <StatCard
          label="Verified Companies"
          value={d.verifiedCompanies}
          hint="Passed verification"
          tone="trust"
          href="/admin/organizations"
        />
        <StatCard
          label="Total Agencies"
          value={d.totalAgencies}
          hint="Recruitment agencies"
          href="/admin/organizations"
        />
        <StatCard
          label="Verified Agencies"
          value={d.verifiedAgencies}
          hint="Passed verification"
          tone="trust"
          href="/admin/organizations"
        />
        <StatCard
          label="Active Vacancies"
          value={d.totalActiveVacancies}
          hint="Live on public board"
          tone="trust"
          href="/admin/jobs"
        />
        <StatCard
          label="Total Applications"
          value={d.totalApplications}
          hint="Open screening workbench"
          tone="accent"
          href="/admin/screening"
        />
        <StatCard
          label="Pending Screening"
          value={d.applicationsPendingScreening}
          hint="Applied or under screening"
          tone={d.applicationsPendingScreening > 0 ? "warn" : "neutral"}
          href="/admin/screening"
        />
        <StatCard
          label="Shortlisted"
          value={d.shortlistedCandidates}
          hint="Awaiting next stage"
          tone="accent"
          href="/admin/screening"
        />
        <StatCard
          label="Interviews In Progress"
          value={d.interviewInProgress}
          hint="Open hiring feedback"
          tone="accent"
          href="/admin/hiring"
        />
        <StatCard
          label="Successful Hires"
          value={d.successfulHires}
          hint="Selected or joined"
          tone="trust"
          href="/admin/hiring"
        />
      </div>

      {/* Action Queues */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-base font-bold text-text">
              Organizations Awaiting Verification
            </h2>
            <Link
              href="/admin/organizations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Review all
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4">
            {pendingOrgs.length === 0 ? (
              <p className="text-xs text-muted-fg">
                Verification queue is clear.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {pendingOrgs.map((org) => (
                  <li
                    key={org.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {org.name}
                      </p>
                      <p className="text-xs text-muted-fg">
                        {org.type}
                        {org.industrialArea?.name ? ` · ${org.industrialArea.name}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={org.verificationStatus} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-display text-base font-bold text-text">
              Jobs Pending Moderation
            </h2>
            <Link
              href="/admin/jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Moderate all
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4">
            {pendingJobs.length === 0 ? (
              <p className="text-xs text-muted-fg">
                Job moderation queue is clear.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {pendingJobs.map((job) => (
                  <li
                    key={job.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {job.title}
                      </p>
                      <p className="text-xs text-muted-fg">
                        {job.organization?.name ?? "Organization"}
                        {job.location?.name ? ` · ${job.location.name}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Recent Audit Activity */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-display text-base font-bold text-text">
            Recent Audit Trail
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-accent hover:underline"
          >
            View full log
          </Link>
        </div>
        <div className="mt-4">
          {audits.length === 0 ? (
            <p className="text-xs text-muted-fg">No audit logs recorded yet.</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {audits.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-border bg-subtle px-2 py-0.5 font-mono-code text-[11px] font-medium text-text">
                      {log.action}
                    </span>
                    <span className="text-text-secondary">
                      {log.entityType}{" "}
                      <span data-visual-mask className="font-mono-code text-muted-fg">
                        {log.entityId.slice(0, 8)}
                      </span>
                    </span>
                  </div>
                  <time data-visual-mask className="text-muted-fg tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
