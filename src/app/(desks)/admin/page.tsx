"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Panel, PageHeader } from "@/components/ui/page";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getAdminDashboard,
  listAdminApplications,
  listAdminAuditLogs,
  listAdminJobs,
  listAdminOrganizations,
  listDeletionRequests,
} from "@/lib/api/admin";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { auditActionLabel, orgTypeLabel } from "@/lib/labels";
import { cn } from "@/lib/cn";

type QueueRow = { id: string; href: string; title: string; detail: string; date?: string };

function Queue({
  title,
  href,
  rows,
  loading,
  failed,
  empty,
}: {
  title: string;
  href: string;
  rows: QueueRow[];
  loading: boolean;
  failed: boolean;
  empty: string;
}) {
  return (
    <Panel
      title={title}
      actions={
        <Link href={href} className="link">
          See all
        </Link>
      }
    >
      {loading ? (
        <ListSkeleton rows={3} />
      ) : failed ? (
        <p className="text-danger">This list did not load. Refresh the page to try again.</p>
      ) : rows.length === 0 ? (
        <p className="text-text-secondary">{empty}</p>
      ) : (
        <ul className="-my-2 divide-y divide-border">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start justify-between gap-5 py-3.5">
              <div className="min-w-0">
                <Link href={row.href} className="font-bold underline-offset-4 hover:underline">
                  {row.title}
                </Link>
                <p className="text-sm text-text-secondary">{row.detail}</p>
              </div>
              {row.date && (
                <p data-visual-mask className="shrink-0 text-sm text-muted-fg tabular-nums">
                  {formatShortDate(row.date)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export default function AdminDashboardPage() {
  const dash = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: ({ signal }) => getAdminDashboard(signal),
  });
  const orgs = useQuery({
    queryKey: ["admin", "orgs", "dashboard"],
    queryFn: ({ signal }) =>
      listAdminOrganizations("page=1&limit=5&verificationStatus=PENDING", signal),
  });
  const jobs = useQuery({
    queryKey: ["admin", "jobs", "dashboard"],
    queryFn: ({ signal }) => listAdminJobs("page=1&limit=5&status=PENDING_REVIEW", signal),
  });
  const applied = useQuery({
    queryKey: ["admin", "applications", "dashboard"],
    queryFn: ({ signal }) => listAdminApplications("page=1&limit=5&status=APPLIED", signal),
  });
  const deletions = useQuery({
    queryKey: ["admin", "deletion-requests", "dashboard"],
    queryFn: ({ signal }) => listDeletionRequests("page=1&limit=1&status=PENDING", signal),
  });
  const audit = useQuery({
    queryKey: ["admin", "audit-logs", "dashboard"],
    queryFn: ({ signal }) => listAdminAuditLogs("page=1&limit=6", signal),
  });

  if (dash.isLoading) return <ListSkeleton rows={3} />;
  if (dash.isError || !dash.data) {
    return (
      <ErrorPanel
        title="Could not load the overview"
        message="Check your connection and try again."
        onRetry={() => dash.refetch()}
      />
    );
  }
  const d = dash.data;

  const work = [
    {
      label: "Applications to screen",
      value: d.applicationsPendingScreening,
      href: "/admin/screening",
    },
    { label: "Jobs to review", value: d.pendingJobs, href: "/admin/jobs" },
    { label: "Organizations to verify", value: d.pendingOrgs, href: "/admin/organizations" },
    {
      label: "Accounts to delete",
      value: deletions.data?.meta?.total,
      href: "/admin/deletion-requests",
    },
  ];

  const totals = [
    ["Live jobs", d.totalActiveVacancies, "/admin/jobs?status=PUBLISHED"],
    ["Applications", d.totalApplications, "/admin/screening?view=ALL"],
    ["Shortlisted", d.shortlistedCandidates, "/admin/screening?view=SHORTLISTED"],
    ["In interviews", d.interviewInProgress, "/admin/hiring?status=INTERVIEW"],
    ["People hired", d.successfulHires, "/admin/hiring?status=SELECTED"],
    ["Candidates", d.totalCandidates, "/admin/candidates", `${d.activeCandidates} active`],
    [
      "Companies",
      d.totalCompanies,
      "/admin/organizations?status=ALL&type=COMPANY",
      `${d.verifiedCompanies} verified`,
    ],
    [
      "Agencies",
      d.totalAgencies,
      "/admin/organizations?status=ALL&type=AGENCY",
      `${d.verifiedAgencies} verified`,
    ],
  ] as const;

  return (
    <div className="space-y-3">
      <PageHeader title="Operations overview" description="Start with what is waiting for us." />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {work.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="panel block p-5 transition-colors hover:bg-(--btn-quiet-hover)"
          >
            <p className="font-semibold">{item.label}</p>
            {/* Yellow marks work that is waiting. Nothing else on this page is yellow. */}
            <p
              className={cn(
                "display mt-3 inline-flex h-16 min-w-16 items-center justify-center rounded-lg px-3 text-[2.75rem] leading-none tabular-nums",
                item.value ? "bg-(--safety-yellow)" : "-ml-3 text-muted-fg",
              )}
            >
              {item.value ?? "–"}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <Queue
          title="New applications"
          href="/admin/screening"
          loading={applied.isLoading}
          failed={applied.isError}
          empty="Nobody is waiting to be screened."
          rows={(applied.data?.data ?? []).map((a) => ({
            id: a.id,
            href: `/admin/screening/${a.id}`,
            title: a.candidate?.fullName ?? "Candidate",
            detail: [a.job?.title, a.job?.organization?.name].filter(Boolean).join(", "),
            date: a.createdAt,
          }))}
        />
        <Queue
          title="Jobs to review"
          href="/admin/jobs"
          loading={jobs.isLoading}
          failed={jobs.isError}
          empty="No jobs are waiting."
          rows={(jobs.data?.data ?? []).map((j) => ({
            id: j.id,
            href: `/admin/jobs?open=${j.id}`,
            title: j.title,
            detail: [j.organization?.name, j.location?.name].filter(Boolean).join(", "),
            date: j.updatedAt,
          }))}
        />
        <Queue
          title="Organizations to verify"
          href="/admin/organizations"
          loading={orgs.isLoading}
          failed={orgs.isError}
          empty="No organizations are waiting."
          rows={(orgs.data?.data ?? []).map((o) => ({
            id: o.id,
            href: `/admin/organizations?open=${o.id}`,
            title: o.name,
            detail: [orgTypeLabel(o.type), o.industrialArea?.name].filter(Boolean).join(", "),
            date: o.verifications?.[0]?.createdAt,
          }))}
        />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="The platform today">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
            {totals.map(([label, value, href, note]) => (
              <li key={label}>
                <Link href={href} className="group block">
                  <span className="display block text-4xl leading-none tabular-nums">{value}</span>
                  <span className="mt-1.5 block font-medium underline-offset-4 group-hover:underline">
                    {label}
                  </span>
                  {note && <span className="block text-sm text-muted-fg">{note}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Latest activity"
          actions={
            <Link href="/admin/audit-logs" className="link">
              See all
            </Link>
          }
        >
          {audit.isError ? (
            <p className="text-danger">The activity did not load.</p>
          ) : !audit.data?.data.length ? (
            <p className="text-text-secondary">Nothing recorded yet.</p>
          ) : (
            <ul className="-my-2 divide-y divide-border">
              {audit.data.data.map((log) => (
                <li key={log.id} className="py-3">
                  <p>{auditActionLabel(log.action)}</p>
                  <p data-visual-mask className="text-sm text-muted-fg tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
