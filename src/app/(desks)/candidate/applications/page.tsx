"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { nextInterview, OPEN_STATUSES, StageBar } from "@/components/applications/parts";
import { Button } from "@/components/ui/button";
import { FilterPills, PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { listMyApplications, type ApplicationDto } from "@/lib/api/applications";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel } from "@/lib/labels";

/** The API returns at most 100 at a time, which covers nearly every candidate in one page. */
const LIMIT = 100;

type View = "all" | "open" | "done";

const isOpen = (app: ApplicationDto) => OPEN_STATUSES.includes(app.status);

export default function CandidateApplicationsPage() {
  const [view, setView] = useState<View>("all");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["candidate", "applications", "page", page],
    queryFn: ({ signal }) => listMyApplications(`page=${page}&limit=${LIMIT}`, signal),
  });

  const all = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? all.length;
  const views: Record<View, ApplicationDto[]> = {
    all,
    open: all.filter(isOpen),
    done: all.filter((app) => !isOpen(app)),
  };
  const shown = views[view];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Your applications"
        description="See where each one has got to. We also email you when something changes."
        actions={
          <Button asChild>
            <Link href="/jobs">Find more jobs</Link>
          </Button>
        }
      />

      {query.isLoading ? (
        <ListSkeleton rows={4} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load your applications"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : total === 0 ? (
        <EmptyPanel
          title="You have not applied for a job yet"
          body="Find a job that fits, choose a resume and send it. You can follow it here."
          action={
            <Button asChild>
              <Link href="/jobs">Find jobs</Link>
            </Button>
          }
        />
      ) : (
        <>
          <FilterPills
            label="Show applications"
            value={view}
            onChange={setView}
            options={[
              { value: "all", label: "All", count: total },
              { value: "open", label: "In progress", count: views.open.length },
              { value: "done", label: "Finished", count: views.done.length },
            ]}
          />
          {shown.length === 0 && (
            <EmptyPanel title="Nothing here" body="No applications match this choice." />
          )}
          <ul className="space-y-2">
            {shown.map((app) => {
              const interview = nextInterview(app.interviews, query.dataUpdatedAt);
              return (
                <li key={app.id} className="panel p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0">
                      <h2>
                        <Link
                          href={`/candidate/applications/${app.id}`}
                          className="text-xl font-bold underline-offset-4 hover:underline"
                        >
                          {app.job?.title ?? "Application"}
                        </Link>
                      </h2>
                      <p className="text-text-secondary">
                        {[app.job?.organization?.name, app.job?.location?.name]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="mt-4 max-w-2xl">
                    <StageBar status={app.status} labels />
                  </div>

                  {interview && (
                    <p className="mt-4 font-semibold">
                      Interview on{" "}
                      <span data-visual-mask>{formatDateTime(interview.scheduledAt)}</span>,{" "}
                      {interviewModeLabel(interview.mode)?.toLowerCase()}
                    </p>
                  )}

                  <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-fg">
                    <span data-visual-mask>Applied {formatShortDate(app.createdAt)}</span>
                    {app.resume?.fileName && (
                      <span className="break-all">Resume: {app.resume.fileName}</span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
          <PaginationBar page={page} limit={LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
