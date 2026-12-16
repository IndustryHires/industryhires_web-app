"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  LockKey,
  Plus,
  ShieldCheck,
  ShieldWarning,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyOrganization } from "@/lib/api/organizations";
import { listOrgJobs } from "@/lib/api/jobs";
import { listOrgApplications } from "@/lib/api/applications";
import { listNotifications } from "@/lib/api/notifications";
import { formatShortDate } from "@/lib/jobs-format";

export default function OrgDashboardPage() {
  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const jobsQuery = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });
  const appsQuery = useQuery({
    queryKey: ["org", "applications"],
    queryFn: ({ signal }) => listOrgApplications("page=1&limit=25", signal),
  });
  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => listNotifications(signal),
  });

  if (orgQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load your organization workspace."
        onRetry={() => orgQuery.refetch()}
      />
    );
  }

  const { organization: org, membership } = orgQuery.data;
  const jobs = jobsQuery.data?.data ?? [];
  // Strict product invariant: backend returns ONLY released applications here.
  const releasedApps = appsQuery.data?.data ?? [];
  const notifications = notificationsQuery.data ?? [];

  const canManageVerification =
    membership.role === "OWNER" || membership.role === "ADMIN";
  const latestVerificationNote = org.verifications?.[0]?.notes;

  const publishedJobs = jobs.filter((j) => j.status === "PUBLISHED");
  const pendingCount = jobs.filter((j) => j.status === "PENDING_REVIEW").length;
  const interviewCount = releasedApps.reduce(
    (sum, a) => sum + (a.interviews?.length ?? 0),
    0,
  );
  const attentionJobs = jobs.filter((j) =>
    ["REJECTED", "DRAFT", "PAUSED", "PENDING_REVIEW"].includes(j.status),
  );

  // Released candidate pipeline breakdown (never displays unreleased candidates)
  const stageShortlisted = releasedApps.filter(
    (a) => !a.outcome && a.status === "SHORTLISTED",
  ).length;
  const stageInterview = releasedApps.filter(
    (a) => !a.outcome && a.status === "INTERVIEW",
  ).length;
  const stageSelected = releasedApps.filter((a) =>
    ["SELECTED", "JOINED"].includes(a.outcome?.status ?? a.status),
  ).length;
  const stageClosed = releasedApps.filter((a) =>
    ["REJECTED", "OFFER_DECLINED", "CLOSED"].includes(
      a.outcome?.status ?? a.status,
    ),
  ).length;
  const pipelineTotal = Math.max(releasedApps.length, 1);

  // Count released candidates per published job
  const releasedCountByJob = new Map<string, number>();
  for (const app of releasedApps) {
    const jid = app.job?.id;
    if (jid) {
      releasedCountByJob.set(jid, (releasedCountByJob.get(jid) ?? 0) + 1);
    }
  }

  // Derive recent hiring activity cleanly from real org endpoints (no invented data)
  const derivedActivity = [
    ...releasedApps.slice(0, 4).map((app) => ({
      id: `app-${app.id}`,
      label: `${app.candidate?.fullName ?? "Candidate"} · ${app.job?.title ?? "Role"}`,
      detail: app.outcome
        ? `Outcome recorded: ${app.outcome.status.replace(/_/g, " ")}`
        : (app.interviews?.length ?? 0) > 0
          ? `Interview scheduled (${app.interviews![0].mode.replace("_", " ")})`
          : "Released by IndustryHires desk",
      date: app.updatedAt ?? app.createdAt ?? "",
      href: `/org/applications/${app.id}`,
    })),
    ...jobs.slice(0, 3).map((job) => ({
      id: `job-${job.id}`,
      label: job.title,
      detail: `Role status: ${job.status.replace(/_/g, " ")}`,
      date: job.updatedAt ?? job.publishedAt ?? job.createdAt ?? "",
      href: `/org/jobs/${job.id}`,
    })),
    ...notifications.slice(0, 3).map((n) => ({
      id: `notif-${n.id}`,
      label: n.title,
      detail: n.body,
      date: n.createdAt,
      href: "/org/applications",
    })),
  ]
    .filter((item) => Boolean(item.date))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Organization Identity Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl leading-tight text-text sm:text-4xl">
              {org.name}
            </h1>
            <StatusBadge status={org.type} />
            <StatusBadge status={org.verificationStatus} />
          </div>
          <p className="mt-1.5 text-sm text-text-secondary">
            {org.industrialArea?.name
              ? `${org.industrialArea.name}, Gujarat`
              : "Gujarat Industrial Corridor"}
            {org.industry?.name ? ` · ${org.industry.name}` : ""}
            {` · Your role: ${membership.role}`}
          </p>
        </div>

        <Button asChild size="md" className="w-full sm:w-auto">
          <Link href="/org/jobs/new">
            <Plus size={15} weight="bold" aria-hidden="true" />
            Post a role
          </Link>
        </Button>
      </header>

      {/* Conditional Verification Gate Banner */}
      {org.verificationStatus === "UNVERIFIED" ||
      org.verificationStatus === "REJECTED" ? (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-warn/40 bg-warn-soft p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldWarning
              size={20}
              weight="fill"
              className="mt-0.5 shrink-0 text-warn"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-text">
                {org.verificationStatus === "REJECTED"
                  ? "Organization verification needs resubmission"
                  : "Complete organization verification to publish roles"}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {org.verificationStatus === "REJECTED" && latestVerificationNote
                  ? `Reviewer note: ${latestVerificationNote}`
                  : "You can draft roles now, but publishing requires IndustryHires verification approval."}
              </p>
            </div>
          </div>
          {canManageVerification ? (
            <Button asChild size="sm">
              <Link href="/org/verification">Submit verification</Link>
            </Button>
          ) : (
            <span className="shrink-0 rounded-md border border-warn/30 bg-surface px-2.5 py-1 text-xs font-medium text-warn">
              Owner / Admin action required
            </span>
          )}
        </div>
      ) : org.verificationStatus === "PENDING" ? (
        <div className="flex items-center gap-3 rounded-xl border border-accent-graphic/35 bg-accent-soft/70 p-4 text-xs text-text-secondary">
          <ShieldCheck
            size={18}
            weight="duotone"
            className="shrink-0 text-accent"
            aria-hidden="true"
          />
          <span>
            Verification submission is{" "}
            <strong className="text-text">pending admin review</strong>. Draft
            roles now and submit them for publication once verified.
          </span>
        </div>
      ) : null}

      {/* Unified 4-Cell Ruled Employer KPI Strip */}
      <section
        aria-label="Employer hiring metrics"
        className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        <Link
          href="/org/jobs"
          className="flex flex-col justify-between p-4 transition-colors hover:bg-elevated sm:p-5"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Published Roles
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-trust tabular-nums">
              {publishedJobs.length}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Live on public board</p>
          </div>
        </Link>

        <Link
          href="/org/jobs"
          className="flex flex-col justify-between border-l border-border p-4 transition-colors hover:bg-elevated sm:p-5 lg:border-l-0"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Pending Moderation
          </span>
          <div className="mt-3">
            <p
              className={
                pendingCount > 0
                  ? "text-2xl font-semibold text-warn tabular-nums"
                  : "text-2xl font-semibold text-text tabular-nums"
              }
            >
              {pendingCount}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Awaiting admin review</p>
          </div>
        </Link>

        <Link
          href="/org/applications"
          className="flex flex-col justify-between p-4 transition-colors hover:bg-elevated sm:p-5"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Released Candidates
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-accent tabular-nums">
              {releasedApps.length}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Screened shortlists only</p>
          </div>
        </Link>

        <Link
          href="/org/applications"
          className="flex flex-col justify-between border-l border-border p-4 transition-colors hover:bg-elevated sm:p-5 lg:border-l-0"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Scheduled Interviews
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-text tabular-nums">
              {interviewCount}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Across released talent</p>
          </div>
        </Link>
      </section>

      {/* Released Candidate Pipeline Band (Strictly Released Profiles Only) */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.07em] text-text">
              Released Candidate Pipeline
            </h2>
            <p className="mt-0.5 text-xs text-muted-fg">
              Only admin-screened profiles explicitly released to {org.name} appear here.
            </p>
          </div>
          <Link
            href="/org/applications"
            className="text-xs font-semibold text-accent hover:underline"
          >
            Open released inbox →
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-muted-fg">Shortlisted</p>
            <p className="mt-0.5 text-lg font-semibold text-text tabular-nums">
              {stageShortlisted}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-muted-fg">Interview</p>
            <p className="mt-0.5 text-lg font-semibold text-accent tabular-nums">
              {stageInterview}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-muted-fg">Selected / Joined</p>
            <p className="mt-0.5 text-lg font-semibold text-trust tabular-nums">
              {stageSelected}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-muted-fg">Closed / Declined</p>
            <p className="mt-0.5 text-lg font-semibold text-text-secondary tabular-nums">
              {stageClosed}
            </p>
          </div>
        </div>

        {releasedApps.length > 0 && (
          <div
            className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-subtle"
            aria-hidden="true"
          >
            {stageShortlisted > 0 && (
              <div
                className="bg-cta"
                style={{ width: `${(stageShortlisted / pipelineTotal) * 100}%` }}
              />
            )}
            {stageInterview > 0 && (
              <div
                className="bg-accent"
                style={{ width: `${(stageInterview / pipelineTotal) * 100}%` }}
              />
            )}
            {stageSelected > 0 && (
              <div
                className="bg-trust"
                style={{ width: `${(stageSelected / pipelineTotal) * 100}%` }}
              />
            )}
            {stageClosed > 0 && (
              <div
                className="bg-border-strong"
                style={{ width: `${(stageClosed / pipelineTotal) * 100}%` }}
              />
            )}
          </div>
        )}
      </section>

      {/* 7 / 5 Operational Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT 7 COLS: Released Candidates + Active Published Jobs */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Recent Released Candidates
              </h2>
              <Link
                href="/org/applications"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Open inbox
              </Link>
            </div>
            <div className="mt-4">
              {appsQuery.isLoading ? (
                <ListSkeleton rows={3} />
              ) : releasedApps.length === 0 ? (
                <EmptyPanel
                  title="No released candidates yet"
                  body="Candidates appear here only after IndustryHires operations reviews and explicitly releases shortlisted profiles for your published roles."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {releasedApps.slice(0, 5).map((app) => (
                    <li key={app.id} className="py-3.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/org/applications/${app.id}`}
                        className="group flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text transition-colors group-hover:text-accent">
                            {app.candidate?.fullName ?? "Candidate"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-fg">
                            {app.job?.title ?? "Role"}
                            {app.candidate?.totalExperienceYears != null
                              ? ` · ${app.candidate.totalExperienceYears} yrs exp`
                              : ""}
                            {app.candidate?.noticePeriodDays != null
                              ? ` · ${app.candidate.noticePeriodDays}d notice`
                              : ""}
                          </p>
                        </div>
                        <StatusBadge status={app.outcome?.status ?? app.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Active Published Jobs */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Active Published Jobs
              </h2>
              <Link
                href="/org/jobs"
                className="text-xs font-semibold text-accent hover:underline"
              >
                All jobs
              </Link>
            </div>
            <div className="mt-4">
              {publishedJobs.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border-strong/70 bg-canvas/60 p-4 text-xs text-muted-fg">
                  No published openings right now. Draft a role and submit it for
                  IndustryHires moderation once verified.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {publishedJobs.slice(0, 4).map((job) => {
                    const releasedCount = releasedCountByJob.get(job.id) ?? 0;
                    return (
                      <li key={job.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              href={`/org/jobs/${job.id}`}
                              className="truncate text-sm font-semibold text-text hover:text-accent"
                            >
                              {job.title}
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-fg">
                              <span>{job.location?.name ?? "Gujarat"}</span>
                              <span className="tabular-nums">
                                · {releasedCount} released
                              </span>
                              {org.type === "AGENCY" && (
                                <span className="inline-flex items-center gap-1 text-accent">
                                  <LockKey size={12} aria-hidden="true" />
                                  {job.clientNamePublic && job.clientCompanyName
                                    ? `Client: ${job.clientCompanyName}`
                                    : "Confidential client"}
                                </span>
                              )}
                            </div>
                          </div>
                          <StatusBadge status={job.status} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT 5 COLS: Jobs Requiring Attention + Recent Hiring Activity */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Jobs Needing Action
              </h2>
              <Link
                href="/org/jobs"
                className="text-xs font-semibold text-accent hover:underline"
              >
                All jobs
              </Link>
            </div>
            <div className="mt-4">
              {attentionJobs.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border-strong/70 bg-canvas/60 p-4 text-xs text-muted-fg">
                  No drafts, paused, or rejected roles waiting for edits.
                </p>
              ) : (
                <ul className="space-y-3">
                  {attentionJobs.slice(0, 4).map((job) => (
                    <li
                      key={job.id}
                      className="rounded-lg border border-border bg-canvas p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/org/jobs/${job.id}`}
                          className="text-sm font-semibold text-text hover:text-accent"
                        >
                          {job.title}
                        </Link>
                        <StatusBadge status={job.status} />
                      </div>
                      {job.moderationNotes && (
                        <p className="mt-1.5 rounded bg-danger-soft px-2.5 py-1.5 text-xs text-danger">
                          Admin note: {job.moderationNotes}
                        </p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between text-xs text-muted-fg">
                        <span data-visual-mask className="font-mono-code text-[11px]">
                          Updated {formatShortDate(job.updatedAt ?? job.createdAt)}
                        </span>
                        <Link
                          href={`/org/jobs/${job.id}/edit`}
                          className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                        >
                          Edit
                          <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Recent Hiring Activity (Derived from Org APIs) */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Recent Hiring Activity
              </h2>
            </div>
            <div className="mt-4">
              {derivedActivity.length === 0 ? (
                <p className="text-xs text-muted-fg">
                  Published roles, released shortlists, and scheduled interviews
                  will appear in this timeline.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {derivedActivity.map((item) => (
                    <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link href={item.href} className="group block">
                        <p className="truncate text-xs font-semibold text-text group-hover:text-accent">
                          {item.label}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-text-secondary">
                          {item.detail}
                        </p>
                        <time
                          data-visual-mask
                          className="mt-1 block font-mono-code text-[11px] text-muted-fg tabular-nums"
                        >
                          {formatShortDate(item.date)}
                        </time>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
