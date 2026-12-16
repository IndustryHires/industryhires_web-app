"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listOrgApplications } from "@/lib/api/applications";
import { listOrgJobs } from "@/lib/api/jobs";

const PAGE_LIMIT = 20;

export default function OrgApplicationsPage() {
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const jobsQuery = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (jobId) qs.set("jobId", jobId);
  if (status) qs.set("status", status);

  const appsQuery = useQuery({
    queryKey: ["org", "applications", jobId, status, page],
    queryFn: ({ signal }) => listOrgApplications(qs.toString(), signal),
  });

  const rows = appsQuery.data?.data ?? [];
  const total = appsQuery.data?.meta?.total ?? rows.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Released Candidates
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Every candidate listed here has been screened by IndustryHires and explicitly released to your organization.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="grid gap-4 rounded-xl border border-border bg-surface p-4 shadow-card sm:grid-cols-2 lg:max-w-2xl">
        <Field label="Filter by job" htmlFor="org-apps-job">
          <Select
            id="org-apps-job"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            {(jobsQuery.data?.data ?? []).map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Filter by stage" htmlFor="org-apps-status">
          <Select
            id="org-apps-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All stages</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </Field>
      </div>

      {appsQuery.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : appsQuery.isError ? (
        <ErrorPanel
          message="Could not load released candidates."
          onRetry={() => appsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="No released candidates match your filters"
          body="Candidates only appear here after passing IndustryHires screening and explicit release."
        />
      ) : (
        <>
          <DataTable
            caption="Released candidate applications"
            rows={rows}
            rowKey={(a) => a.id}
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (a) => (
                  <div>
                    <Link
                      href={`/org/applications/${a.id}`}
                      className="font-semibold text-text hover:text-accent"
                    >
                      {a.candidate?.fullName ?? "Candidate"}
                    </Link>
                    {a.candidate?.designation && (
                      <p className="text-xs text-muted-fg">
                        {a.candidate.designation}
                      </p>
                    )}
                  </div>
                ),
              },
              {
                key: "role",
                header: "Role",
                render: (a) => (
                  <span className="text-xs text-text-secondary">
                    {a.job?.title ?? "—"}
                  </span>
                ),
              },
              {
                key: "exp",
                header: "Exp / Notice",
                render: (a) => (
                  <span className="text-xs text-text-secondary tabular-nums">
                    {a.candidate?.totalExperienceYears != null
                      ? `${a.candidate.totalExperienceYears} yrs`
                      : "—"}
                    {a.candidate?.noticePeriodDays != null
                      ? ` · ${a.candidate.noticePeriodDays}d notice`
                      : ""}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Stage / Outcome",
                render: (a) => (
                  <StatusBadge status={a.outcome?.status ?? a.status} />
                ),
              },
              {
                key: "action",
                header: "Workspace",
                align: "right",
                render: (a) => (
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/org/applications/${a.id}`}>Review candidate</Link>
                  </Button>
                ),
              },
            ]}
            mobileCard={(a) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/org/applications/${a.id}`}
                      className="font-semibold text-text hover:text-accent"
                    >
                      {a.candidate?.fullName ?? "Candidate"}
                    </Link>
                    <p className="text-xs text-muted-fg">
                      {a.job?.title ?? "Role"}
                    </p>
                  </div>
                  <StatusBadge status={a.outcome?.status ?? a.status} />
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span className="text-muted-fg tabular-nums">
                    {a.candidate?.totalExperienceYears != null
                      ? `${a.candidate.totalExperienceYears} yrs exp`
                      : "Experience N/A"}
                  </span>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/org/applications/${a.id}`}>Review</Link>
                  </Button>
                </div>
              </div>
            )}
          />

          <PaginationBar
            page={page}
            limit={PAGE_LIMIT}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
