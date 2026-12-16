"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { listOrgJobs } from "@/lib/api/jobs";
import { formatShortDate, jobLocationLabel } from "@/lib/jobs-format";

type TabValue = "ALL" | "PUBLISHED" | "PENDING_REVIEW" | "DRAFT" | "PAUSED_CLOSED" | "REJECTED";

export default function OrgJobsPage() {
  const [tab, setTab] = useState<TabValue>("ALL");

  const jobsQuery = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });

  const allJobs = jobsQuery.data?.data ?? [];
  const filtered = allJobs.filter((j) => {
    if (tab === "ALL") return true;
    if (tab === "PAUSED_CLOSED") {
      return ["PAUSED", "CLOSED", "EXPIRED"].includes(j.status);
    }
    return j.status === tab;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-text">
            Jobs
          </h1>
          <p className="mt-1 text-sm text-muted-fg">
            Create drafts, submit roles for moderation, and manage active listings.
          </p>
        </div>
        <Button asChild size="md">
          <Link href="/org/jobs/new">
            <Plus size={15} weight="bold" aria-hidden="true" />
            New job
          </Link>
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabValue)}>
        <TabsList>
          <TabsTrigger value="ALL">All ({allJobs.length})</TabsTrigger>
          <TabsTrigger value="PUBLISHED">Published</TabsTrigger>
          <TabsTrigger value="PENDING_REVIEW">Pending review</TabsTrigger>
          <TabsTrigger value="DRAFT">Drafts</TabsTrigger>
          <TabsTrigger value="PAUSED_CLOSED">Paused / Closed</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-6">
      {jobsQuery.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : jobsQuery.isError ? (
        <ErrorPanel
          message="Could not load your organization jobs."
          onRetry={() => jobsQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyPanel
          title={allJobs.length === 0 ? "No jobs created yet" : "No jobs in this status"}
          body="Create a draft opening and submit it for IndustryHires moderation."
          action={
            <Button asChild size="sm">
              <Link href="/org/jobs/new">Create first role</Link>
            </Button>
          }
        />
      ) : (
        <DataTable
          caption="Organization job openings"
          rows={filtered}
          rowKey={(j) => j.id}
          columns={[
            {
              key: "title",
              header: "Role",
              render: (j) => (
                <div>
                  <Link
                    href={`/org/jobs/${j.id}`}
                    className="font-semibold text-text hover:text-accent"
                  >
                    {j.title}
                  </Link>
                  {j.department?.name && (
                    <p className="text-xs text-muted-fg">{j.department.name}</p>
                  )}
                </div>
              ),
            },
            {
              key: "belt",
              header: "Belt",
              render: (j) => (
                <span className="text-xs text-text-secondary">{jobLocationLabel(j)}</span>
              ),
            },
            {
              key: "openings",
              header: "Openings",
              render: (j) => (
                <span className="text-xs tabular-nums">{j.openings ?? 1}</span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (j) => <StatusBadge status={j.status} />,
            },
            {
              key: "actions",
              header: "Actions",
              align: "right",
              render: (j) => (
                <div className="flex justify-end gap-2">
                  {["DRAFT", "REJECTED", "PAUSED"].includes(j.status) && (
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/org/jobs/${j.id}/edit`}>Edit</Link>
                    </Button>
                  )}
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/org/jobs/${j.id}`}>Manage</Link>
                  </Button>
                </div>
              ),
            },
          ]}
          mobileCard={(j) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/org/jobs/${j.id}`}
                    className="font-semibold text-text hover:text-accent"
                  >
                    {j.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-fg">
                    {jobLocationLabel(j)} · {j.openings ?? 1} opening(s)
                  </p>
                </div>
                <StatusBadge status={j.status} />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                <span data-visual-mask className="text-muted-fg">
                  Updated {formatShortDate(j.updatedAt ?? j.createdAt)}
                </span>
                <div className="flex gap-2">
                  {["DRAFT", "REJECTED", "PAUSED"].includes(j.status) && (
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/org/jobs/${j.id}/edit`}>Edit</Link>
                    </Button>
                  )}
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/org/jobs/${j.id}`}>Manage</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        />
      )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
