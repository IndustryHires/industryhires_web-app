"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { nextInterview } from "@/components/applications/parts";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge, statusLabel } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listOrgApplications, type ApplicationDto } from "@/lib/api/applications";
import { listOrgJobs } from "@/lib/api/jobs";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel, noticeLabel, yearsLabel } from "@/lib/labels";

const PAGE_LIMIT = 20;
const STAGES = ["SHORTLISTED", "INTERVIEW", "SELECTED", "ON_HOLD", "REJECTED", "CLOSED"];

function experience(app: ApplicationDto) {
  return yearsLabel(app.candidate?.totalExperienceYears) ?? "Not given";
}

export default function OrgApplicationsPage() {
  const params = useSearchParams();
  const [jobId, setJobId] = useState(params.get("jobId") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [page, setPage] = useState(1);

  const jobsQuery = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (jobId) qs.set("jobId", jobId);
  if (status) qs.set("status", status);

  const query = useQuery({
    queryKey: ["org", "applications", "list", jobId, status, page],
    queryFn: ({ signal }) => listOrgApplications(qs.toString(), signal),
    placeholderData: keepPreviousData,
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const filtered = Boolean(jobId || status);

  function interviewText(app: ApplicationDto) {
    const next = nextInterview(app.interviews, query.dataUpdatedAt);
    if (next) return `${formatDateTime(next.scheduledAt)}, ${interviewModeLabel(next.mode)}`;
    return app.interviews?.length ? "No more planned" : "None yet";
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Candidates" description="Everyone here has passed our screening." />

      <div className="grid gap-4 sm:max-w-2xl sm:grid-cols-2">
        <Field label="Job" htmlFor="org-apps-job">
          <Select
            id="org-apps-job"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All jobs</option>
            {(jobsQuery.data?.data ?? []).map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Stage" htmlFor="org-apps-status">
          <Select
            id="org-apps-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load candidates"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title={filtered ? "No candidates match" : "No candidates yet"}
          body={
            filtered
              ? "Try another job or stage."
              : "When someone applies and passes our screening, they appear here."
          }
        />
      ) : (
        <>
          <DataTable
            caption="Candidates shared with you"
            rows={rows}
            rowKey={(a) => a.id}
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (a) => (
                  <>
                    <Link
                      href={`/org/applications/${a.id}`}
                      className="text-base font-bold underline-offset-4 hover:underline"
                    >
                      {a.candidate?.fullName ?? "Candidate"}
                    </Link>
                    {a.candidate?.designation && (
                      <p className="text-muted-fg">{a.candidate.designation}</p>
                    )}
                  </>
                ),
              },
              { key: "role", header: "Job", render: (a) => a.job?.title ?? "Not given" },
              {
                key: "exp",
                header: "Experience",
                className: "whitespace-nowrap",
                render: (a) => experience(a),
              },
              {
                key: "notice",
                header: "Can join",
                className: "whitespace-nowrap",
                render: (a) => noticeLabel(a.candidate?.noticePeriodDays) ?? "Not given",
              },
              {
                key: "interview",
                header: "Interview",
                render: (a) => <span data-visual-mask>{interviewText(a)}</span>,
              },
              {
                key: "status",
                header: "Stage",
                render: (a) => <StatusBadge status={a.outcome?.status ?? a.status} />,
              },
              {
                key: "action",
                header: "Actions",
                align: "right",
                render: (a) => (
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/org/applications/${a.id}`}>
                      Open<span className="sr-only"> {a.candidate?.fullName}</span>
                    </Link>
                  </Button>
                ),
              },
            ]}
            mobileCard={(a) => (
              <div className="space-y-3">
                <div>
                  <Link
                    href={`/org/applications/${a.id}`}
                    className="text-lg font-bold underline-offset-4 hover:underline"
                  >
                    {a.candidate?.fullName ?? "Candidate"}
                  </Link>
                  <p className="text-sm text-text-secondary">
                    {[a.candidate?.designation, yearsLabel(a.candidate?.totalExperienceYears)]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-sm text-muted-fg">
                    For {a.job?.title}, applied {formatShortDate(a.createdAt)}
                  </p>
                </div>
                <StatusBadge status={a.outcome?.status ?? a.status} />
                {Boolean(a.interviews?.length) && (
                  <p data-visual-mask className="text-sm">
                    Interview: {interviewText(a)}
                  </p>
                )}
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
