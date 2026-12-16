"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarBlank, FileText, MapPin } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { listMyApplications } from "@/lib/api/applications";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";

type FilterBucket = "all" | "screening" | "active" | "closed";

export default function CandidateApplicationsPage() {
  const [bucket, setBucket] = useState<FilterBucket>("all");

  const appsQuery = useQuery({
    queryKey: ["candidate", "applications"],
    queryFn: ({ signal }) => listMyApplications("page=1&limit=50", signal),
  });

  const allApps = appsQuery.data?.data ?? [];
  const filtered = allApps.filter((app) => {
    if (bucket === "all") return true;
    if (bucket === "screening") {
      return ["APPLIED", "UNDER_SCREENING", "ON_HOLD"].includes(app.status);
    }
    if (bucket === "active") {
      return ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(app.status);
    }
    return ["NOT_SHORTLISTED", "REJECTED", "CLOSED"].includes(app.status);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-text">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-muted-fg">
            Track every role through IndustryHires screening, employer release, interviews, and outcomes.
          </p>
        </div>
        <Button asChild size="md">
          <Link href="/jobs">Browse open roles</Link>
        </Button>
      </div>

      <Tabs value={bucket} onValueChange={(v) => setBucket(v as FilterBucket)}>
        <TabsList>
          <TabsTrigger value="all">All ({allApps.length})</TabsTrigger>
          <TabsTrigger value="screening">In Screening</TabsTrigger>
          <TabsTrigger value="active">Shortlisted &amp; Interviews</TabsTrigger>
          <TabsTrigger value="closed">Closed / Outcomes</TabsTrigger>
        </TabsList>

        <TabsContent value={bucket} className="mt-6">
      {appsQuery.isLoading ? (
        <ListSkeleton rows={4} />
      ) : appsQuery.isError ? (
        <ErrorPanel
          message="Could not load your applications."
          onRetry={() => appsQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyPanel
          title={allApps.length === 0 ? "No applications submitted yet" : "No applications in this category"}
          body={
            allApps.length === 0
              ? "Browse verified industrial roles and apply with your primary resume."
              : "Switch tabs to inspect applications in other stages."
          }
          action={
            allApps.length === 0 ? (
              <Button asChild size="sm">
                <Link href="/jobs">Explore open roles</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((app) => {
            const nextInterview = app.interviews?.[0];
            return (
              <li key={app.id}>
                <Link
                  href={`/candidate/applications/${app.id}`}
                  className="group block rounded-xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-accent"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-text group-hover:text-accent">
                          {app.job?.title ?? "Application"}
                        </h2>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="mt-1 text-xs text-text-secondary">
                        {app.job?.organization?.name ?? "Verified organization"}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-fg">
                        {app.job?.location?.name && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} aria-hidden="true" />
                            {app.job.location.name}, Gujarat
                          </span>
                        )}
                        {app.resume?.fileName && (
                          <span className="inline-flex items-center gap-1">
                            <FileText size={13} aria-hidden="true" />
                            {app.resume.fileName}
                          </span>
                        )}
                        {app.createdAt && (
                          <span data-visual-mask className="tabular-nums">
                            Applied {formatShortDate(app.createdAt)}
                          </span>
                        )}
                      </div>

                      {nextInterview && (
                        <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-accent/25 bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                          <CalendarBlank size={14} aria-hidden="true" />
                          <span data-visual-mask>
                            Interview: {formatDateTime(nextInterview.scheduledAt)} ({nextInterview.mode.replace("_", " ")})
                          </span>
                        </div>
                      )}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent">
                      View timeline
                      <ArrowRight size={14} weight="bold" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
