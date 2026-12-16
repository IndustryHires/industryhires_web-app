"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  MapPin,
  SealCheck,
} from "@phosphor-icons/react";
import { listPublicJobs } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";
import {
  employmentTypeLabel,
  jobExperienceLabel,
  jobLocationLabel,
  jobSalaryLabel,
} from "@/lib/jobs-format";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Button } from "@/components/ui/button";

export function FeaturedJobs({ initialJobs }: { initialJobs?: PublicJob[] }) {
  const searchParams = useSearchParams();
  const mode = searchParams.get("featured"); // Preserve QA hook: ?featured=empty|error

  const jobsQuery = useQuery({
    queryKey: ["public-jobs", "featured"],
    queryFn: ({ signal }) =>
      listPublicJobs({ page: 1, limit: 6 }, signal).then((r) => r.data),
    initialData: initialJobs && initialJobs.length > 0 ? initialJobs : undefined,
    enabled: mode !== "empty" && mode !== "error",
  });

  const isError = mode === "error" || (mode !== "empty" && jobsQuery.isError);
  const isLoading = mode !== "empty" && mode !== "error" && jobsQuery.isLoading;
  const jobs = mode === "empty" ? [] : (jobsQuery.data ?? []);
  const errorMsg =
    mode === "error"
      ? "Unable to load featured openings right now."
      : jobsQuery.error instanceof Error
        ? jobsQuery.error.message
        : "Unable to load roles.";

  return (
    <section className="bg-canvas py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
              Live Openings
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
              Latest Industrial Jobs
            </h2>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/jobs">
              View all open roles
              <ArrowRight size={14} weight="bold" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-8">
          {isLoading && <TableSkeleton rows={5} cols={4} />}

          {isError && (
            <ErrorPanel
              title="Could not load featured openings"
              message={errorMsg}
              onRetry={() => jobsQuery.refetch()}
            />
          )}

          {!isLoading && !isError && jobs.length === 0 && (
            <EmptyPanel
              title="No published openings right now"
              body="New verified chemical and manufacturing roles appear here as soon as admin moderation clears them. Create your candidate profile or explore the directory."
              action={
                <Button asChild size="sm">
                  <Link href="/register?role=candidate">
                    Create candidate profile
                  </Link>
                </Button>
              }
            />
          )}

          {!isLoading && !isError && jobs.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              {/* Desktop Ledger Column Header (lg+) */}
              <div
                aria-hidden="true"
                className="hidden border-b border-border bg-subtle/55 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg lg:grid lg:grid-cols-[2.4fr_1fr_0.9fr_1.1fr_0.55fr] lg:items-center lg:gap-4"
              >
                <span>Role &amp; Organization</span>
                <span>Corridor</span>
                <span>Experience</span>
                <span>Compensation / Type</span>
                <span className="text-right">Inspect</span>
              </div>

              {/* Single-DOM Responsive Hairline Ledger Rows */}
              <ul className="divide-y divide-border">
                {jobs.map((job) => {
                  const salary = jobSalaryLabel(job);
                  const isAgency = job.organization?.type === "AGENCY";
                  return (
                    <li key={job.id}>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="group block px-4 py-4 transition-colors hover:bg-elevated sm:px-5 lg:grid lg:grid-cols-[2.4fr_1fr_0.9fr_1.1fr_0.55fr] lg:items-center lg:gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-2 lg:block">
                            <h3 className="text-sm font-semibold text-text transition-colors group-hover:text-accent sm:text-[15px]">
                              {job.title}
                            </h3>
                            <span className="shrink-0 rounded-full border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-text-secondary lg:hidden">
                              {employmentTypeLabel(job.employmentType)}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-fg">
                            {job.organization?.verificationStatus === "VERIFIED" && (
                              <SealCheck
                                size={14}
                                weight="fill"
                                className="shrink-0 text-trust"
                                aria-label="Verified employer"
                              />
                            )}
                            <span className="truncate">
                              {job.organization?.name ?? "Verified Employer"}
                            </span>
                            {isAgency && (
                              <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-medium text-accent-soft-fg">
                                Mandated Agency
                              </span>
                            )}
                            {job.department?.name && (
                              <span className="hidden sm:inline">
                                · {job.department.name}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary lg:mt-0 lg:contents">
                          <span className="inline-flex items-center gap-1">
                            <MapPin
                              size={13}
                              className="text-muted-fg lg:hidden"
                              aria-hidden="true"
                            />
                            {jobLocationLabel(job)}
                          </span>

                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Briefcase
                              size={13}
                              className="text-muted-fg lg:hidden"
                              aria-hidden="true"
                            />
                            {jobExperienceLabel(job)}
                          </span>

                          <div className="ml-auto lg:ml-0">
                            <p
                              className={
                                salary
                                  ? "text-xs font-semibold text-trust tabular-nums"
                                  : "text-xs text-muted-fg"
                              }
                            >
                              {salary ?? "Undisclosed"}
                            </p>
                            <p className="hidden text-[11px] text-muted-fg lg:block">
                              {employmentTypeLabel(job.employmentType)}
                            </p>
                          </div>

                          <span className="hidden items-center justify-end gap-1 text-xs font-semibold text-accent group-hover:text-accent-hover lg:inline-flex">
                            View
                            <ArrowRight size={13} weight="bold" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
