"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table";
import { Select } from "@/components/ui/field";
import { FilterPills, PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge, statusLabel } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminJobs, listHiringFeedback, type HiringFeedbackItem } from "@/lib/api/admin";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel, yearsLabel } from "@/lib/labels";

const PAGE_LIMIT = 20;
const VIEWS = [
  { value: "ALL", label: "All" },
  { value: "INTERVIEW", label: "Interview" },
  { value: "SELECTED", label: "Selected" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CLOSED", label: "Closed" },
];

function Interviews({ item }: { item: HiringFeedbackItem }) {
  if (!item.interviews?.length) return <span className="text-muted-fg">None yet</span>;
  return (
    <ul className="space-y-3">
      {item.interviews.map((iv) => (
        <li key={iv.id}>
          <p data-visual-mask className="font-medium tabular-nums">
            {formatDateTime(iv.scheduledAt)}
          </p>
          <p className="break-words text-text-secondary">
            {[interviewModeLabel(iv.mode), iv.location].filter(Boolean).join(", ")}
          </p>
          {iv.status && <p className="text-muted-fg">{statusLabel(iv.status)}</p>}
          {iv.feedback && <p className="mt-1 whitespace-pre-line">Feedback: {iv.feedback}</p>}
        </li>
      ))}
    </ul>
  );
}

function Result({ item }: { item: HiringFeedbackItem }) {
  const { outcome } = item;
  if (!outcome) return <span className="text-muted-fg">Not recorded</span>;
  return (
    <div className="space-y-1">
      <StatusBadge status={outcome.status} />
      {outcome.offerDate && <p>Offer {formatShortDate(outcome.offerDate)}</p>}
      {outcome.joiningDate && <p>Joins {formatShortDate(outcome.joiningDate)}</p>}
      {outcome.notes && <p className="whitespace-pre-line text-text-secondary">{outcome.notes}</p>}
    </div>
  );
}

export default function AdminHiringPage() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get("status") ?? "ALL");
  const [jobId, setJobId] = useState("");
  const [page, setPage] = useState(1);

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (status !== "ALL") qs.set("status", status);
  if (jobId) qs.set("jobId", jobId);

  const query = useQuery({
    queryKey: ["admin", "hiring-feedback", status, jobId, page],
    queryFn: ({ signal }) => listHiringFeedback(qs.toString(), signal),
    placeholderData: keepPreviousData,
  });
  const jobs = useQuery({
    queryKey: ["admin", "jobs", "picker"],
    queryFn: ({ signal }) => listAdminJobs("page=1&limit=100", signal),
  }).data?.data;

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;

  function person(a: HiringFeedbackItem) {
    return (
      <>
        <Link
          href={`/admin/screening/${a.id}`}
          className="text-base font-bold underline-offset-4 hover:underline"
        >
          {a.candidate?.fullName ?? "Candidate"}
        </Link>
        <p className="text-muted-fg">
          {[a.candidate?.designation, yearsLabel(a.candidate?.totalExperienceYears)]
            .filter(Boolean)
            .join(", ")}
        </p>
      </>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Hiring results"
        description="Interviews and results that employers have recorded."
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <FilterPills
          label="Show stage"
          options={VIEWS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <Select
          aria-label="Job"
          className="w-full sm:w-80"
          value={jobId}
          onChange={(e) => {
            setJobId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All jobs</option>
          {jobs?.map((j) => (
            <option key={j.id} value={j.id}>
              {[j.title, j.organization?.name].filter(Boolean).join(", ")}
            </option>
          ))}
        </Select>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load hiring results"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="Nothing here yet"
          body="Interviews and results appear when employers record them."
        />
      ) : (
        <>
          <DataTable
            caption="Hiring results"
            rows={rows}
            rowKey={(a) => a.id}
            columns={[
              { key: "candidate", header: "Candidate", render: person },
              {
                key: "job",
                header: "Job",
                render: (a) => (
                  <>
                    <p>{a.job?.title}</p>
                    <p className="text-muted-fg">{a.job?.organization?.name}</p>
                  </>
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
                className: "max-w-72",
                render: (a) => <Interviews item={a} />,
              },
              {
                key: "result",
                header: "Result",
                className: "max-w-72",
                render: (a) => <Result item={a} />,
              },
              {
                key: "updated",
                header: "Last change",
                className: "whitespace-nowrap",
                render: (a) => <span data-visual-mask>{formatShortDate(a.updatedAt)}</span>,
              },
            ]}
            mobileCard={(a) => (
              <div className="space-y-4 text-sm">
                <div>
                  {person(a)}
                  <p className="text-muted-fg">
                    For {[a.job?.title, a.job?.organization?.name].filter(Boolean).join(", ")}
                  </p>
                </div>
                <StatusBadge status={a.status} />
                <div>
                  <p className="mb-1 text-muted-fg">Interviews</p>
                  <Interviews item={a} />
                </div>
                <div>
                  <p className="mb-1 text-muted-fg">Result</p>
                  <Result item={a} />
                </div>
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
