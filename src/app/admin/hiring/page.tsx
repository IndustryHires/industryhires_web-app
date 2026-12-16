"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  listAdminJobs,
  listHiringFeedback,
  type HiringFeedbackItem,
} from "@/lib/api/admin";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

function InterviewSummary({ item }: { item: HiringFeedbackItem }) {
  const interviews = item.interviews ?? [];
  if (interviews.length === 0) {
    return <span className="text-xs text-muted-fg">No interviews</span>;
  }
  return (
    <ul className="space-y-1.5">
      {interviews.map((i) => (
        <li key={i.id} className="text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {i.status && <StatusBadge status={i.status} className="text-[10px] px-2 py-0" />}
            <time data-visual-mask className="text-muted-fg tabular-nums">
              {formatDateTime(i.scheduledAt)}
            </time>
          </div>
          {i.feedback && (
            <p className="mt-0.5 max-w-xs whitespace-pre-line text-text-secondary">
              {i.feedback}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function OutcomeSummary({ item }: { item: HiringFeedbackItem }) {
  const o = item.outcome;
  if (!o) return <span className="text-xs text-muted-fg">Pending</span>;
  return (
    <div className="space-y-1 text-xs">
      <StatusBadge status={o.status} />
      {o.joiningDate && (
        <p className="text-muted-fg">Joining {formatShortDate(o.joiningDate)}</p>
      )}
      {o.notes && <p className="max-w-xs text-text-secondary">{o.notes}</p>}
    </div>
  );
}

export default function AdminHiringFeedbackPage() {
  const [status, setStatus] = useState("ALL");
  const [jobId, setJobId] = useState("");
  const [page, setPage] = useState(1);

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (status !== "ALL") qs.set("status", status);
  if (jobId) qs.set("jobId", jobId);

  const query = useQuery({
    queryKey: ["admin", "hiring-feedback", status, jobId, page],
    queryFn: ({ signal }) => listHiringFeedback(qs.toString(), signal),
  });
  const jobsQuery = useQuery({
    queryKey: ["admin", "jobs", "picker"],
    queryFn: ({ signal }) => listAdminJobs("page=1&limit=100", signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const jobOptions = jobsQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Hiring Feedback
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Track interviews and final outcomes reported by employers after candidates are released.
        </p>
      </div>

      <div className="max-w-md">
        <Field label="Vacancy" htmlFor="hiring-filter-job">
          <Select
            id="hiring-filter-job"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All vacancies</option>
            {jobOptions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
                {j.organization?.name ? ` — ${j.organization.name}` : ""}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Tabs
        value={status}
        onValueChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="ALL">All</TabsTrigger>
          <TabsTrigger value="INTERVIEW">Interview</TabsTrigger>
          <TabsTrigger value="SELECTED">Selected</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="CLOSED">Closed</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-6">
          {query.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : query.isError ? (
            <ErrorPanel
              message="Could not load hiring feedback."
              onRetry={() => query.refetch()}
            />
          ) : rows.length === 0 ? (
            <EmptyPanel
              title="No hiring feedback yet"
              body="Interviews and outcomes will appear here as employers progress candidates."
            />
          ) : (
            <>
              <DataTable
                caption="Hiring feedback board"
                rows={rows}
                rowKey={(a) => a.id}
                columns={[
                  {
                    key: "candidate",
                    header: "Candidate",
                    render: (a) => (
                      <div>
                        {a.candidate ? (
                          <Link
                            href={`/admin/candidates/${a.candidate.id}`}
                            className="font-semibold text-text hover:text-accent hover:underline"
                          >
                            {a.candidate.fullName}
                          </Link>
                        ) : (
                          <p className="font-semibold text-text">Candidate</p>
                        )}
                        <p className="text-xs text-muted-fg">
                          {a.candidate?.designation ?? "—"}
                          {a.candidate?.totalExperienceYears != null
                            ? ` · ${a.candidate.totalExperienceYears} yrs`
                            : ""}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "job",
                    header: "Role & Organization",
                    render: (a) => (
                      <div>
                        <p className="text-sm font-medium text-text">{a.job?.title ?? "Role"}</p>
                        <p className="text-xs text-muted-fg">
                          {a.job?.organization?.name ?? "Organization"}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "status",
                    header: "Stage",
                    render: (a) => <StatusBadge status={a.status} />,
                  },
                  {
                    key: "interviews",
                    header: "Interviews",
                    render: (a) => <InterviewSummary item={a} />,
                  },
                  {
                    key: "outcome",
                    header: "Outcome",
                    render: (a) => <OutcomeSummary item={a} />,
                  },
                  {
                    key: "updated",
                    header: "Updated",
                    align: "right",
                    render: (a) => (
                      <time data-visual-mask className="text-xs text-muted-fg tabular-nums">
                        {formatShortDate(a.updatedAt)}
                      </time>
                    ),
                  },
                ]}
                mobileCard={(a) => (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-text">
                          {a.candidate?.fullName ?? "Candidate"}
                        </p>
                        <p className="text-xs text-muted-fg">
                          {a.job?.title ?? "Role"} · {a.job?.organization?.name ?? ""}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="border-t border-border pt-2.5">
                      <InterviewSummary item={a} />
                    </div>
                    <OutcomeSummary item={a} />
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
