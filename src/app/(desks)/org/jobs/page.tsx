"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FilterPills, PageHeader } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listOrgJobs } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";
import { formatShortDate } from "@/lib/jobs-format";
import { departmentLabel } from "@/lib/labels";

const VIEWS = {
  ALL: { label: "All", statuses: null },
  PUBLISHED: { label: "Live", statuses: ["PUBLISHED"] },
  PENDING_REVIEW: { label: "Waiting for review", statuses: ["PENDING_REVIEW"] },
  DRAFT: { label: "Drafts", statuses: ["DRAFT"] },
  REJECTED: { label: "Not approved", statuses: ["REJECTED"] },
  PAUSED: { label: "Paused", statuses: ["PAUSED"] },
  ENDED: { label: "Closed", statuses: ["CLOSED", "EXPIRED"] },
};
type View = keyof typeof VIEWS;

function inView(job: PublicJob, view: View) {
  return VIEWS[view].statuses?.includes(job.status) ?? true;
}

function JobActions({ job }: { job: PublicJob }) {
  return (
    <div className="flex gap-2 lg:justify-end">
      {["DRAFT", "REJECTED", "PAUSED"].includes(job.status) && (
        <Button asChild size="sm" variant="secondary">
          <Link href={`/org/jobs/${job.id}/edit`}>
            Edit<span className="sr-only"> {job.title}</span>
          </Link>
        </Button>
      )}
      <Button asChild size="sm" variant="secondary">
        <Link href={`/org/jobs/${job.id}`}>
          Open<span className="sr-only"> {job.title}</span>
        </Link>
      </Button>
    </div>
  );
}

function JobName({ job }: { job: PublicJob }) {
  return (
    <>
      <Link
        href={`/org/jobs/${job.id}`}
        className="text-base font-bold underline-offset-4 hover:underline"
      >
        {job.title}
      </Link>
      {job.department?.name && <p className="text-muted-fg">{departmentLabel(job.department.name)}</p>}
    </>
  );
}

export default function OrgJobsPage() {
  const [view, setView] = useState<View>("ALL");

  const query = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });

  const jobs = query.data?.data ?? [];
  const rows = jobs.filter((job) => inView(job, view));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Your jobs"
        description="We review each job before it goes live."
        actions={
          <Button asChild size="lg" variant="yellow">
            <Link href="/org/jobs/new">Post a job</Link>
          </Button>
        }
      />

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load your jobs"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : jobs.length === 0 ? (
        <EmptyPanel
          title="You have not added a job yet"
          body="Write a draft, then send it to us for review."
        />
      ) : (
        <>
          <FilterPills
            label="Show jobs"
            value={view}
            onChange={setView}
            options={(Object.keys(VIEWS) as View[])
              .map((value) => ({
                value,
                label: VIEWS[value].label,
                count: jobs.filter((job) => inView(job, value)).length,
              }))
              .filter((option) => option.count > 0 || option.value === view)}
          />
          {rows.length === 0 ? (
            <EmptyPanel title="Nothing here" body="No jobs match this choice." />
          ) : (
            <DataTable
              caption="Your jobs"
              rows={rows}
              rowKey={(job) => job.id}
              columns={[
                { key: "title", header: "Job", render: (job) => <JobName job={job} /> },
                {
                  key: "estate",
                  header: "Estate",
                  render: (job) => job.location?.name ?? "Not set",
                },
                {
                  key: "openings",
                  header: "Openings",
                  render: (job) => <span className="tabular-nums">{job.openings ?? 1}</span>,
                },
                {
                  key: "closes",
                  header: "Closes",
                  className: "whitespace-nowrap",
                  render: (job) => (job.closingDate ? formatShortDate(job.closingDate) : "Not set"),
                },
                {
                  key: "updated",
                  header: "Last change",
                  className: "whitespace-nowrap",
                  render: (job) => (
                    <span data-visual-mask>{formatShortDate(job.updatedAt ?? job.createdAt)}</span>
                  ),
                },
                {
                  key: "status",
                  header: "Status",
                  render: (job) => <StatusBadge status={job.status} />,
                },
                {
                  key: "actions",
                  header: "Actions",
                  align: "right",
                  render: (job) => <JobActions job={job} />,
                },
              ]}
              mobileCard={(job) => (
                <div className="space-y-3">
                  <div>
                    <JobName job={job} />
                  </div>
                  <StatusBadge status={job.status} />
                  <p className="text-sm text-text-secondary">
                    {[
                      job.location?.name,
                      `${job.openings ?? 1} ${(job.openings ?? 1) === 1 ? "opening" : "openings"}`,
                      job.closingDate && `closes ${formatShortDate(job.closingDate)}`,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <JobActions job={job} />
                </div>
              )}
            />
          )}
        </>
      )}
    </div>
  );
}
