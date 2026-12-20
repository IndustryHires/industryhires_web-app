"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { nextInterview } from "@/components/applications/parts";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { NotificationItem, useNotifications } from "@/components/ui/notification-bell";
import { Notice, PageHeader, Panel } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { listOrgApplications } from "@/lib/api/applications";
import { listOrgJobs } from "@/lib/api/jobs";
import { getMyOrganization } from "@/lib/api/organizations";
import type { PublicJob } from "@/lib/api/types";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel, yearsLabel } from "@/lib/labels";

/** What the employer should do about a job that is not live, or null when nothing is needed. */
function jobTask(job: PublicJob): { text: string; action: string; href: string } | null {
  switch (job.status) {
    case "REJECTED":
      return {
        text: job.moderationNotes
          ? `Not approved: ${job.moderationNotes}`
          : "Not approved. Change it and send it again.",
        action: "Fix it",
        href: `/org/jobs/${job.id}/edit`,
      };
    case "DRAFT":
      return {
        text: "Draft. Finish it and send it for review.",
        action: "Finish it",
        href: `/org/jobs/${job.id}/edit`,
      };
    case "PAUSED":
      return {
        text: "Paused. Job seekers cannot see it.",
        action: "Open it",
        href: `/org/jobs/${job.id}`,
      };
    default:
      return null;
  }
}

export default function OrgDashboardPage() {
  const { user } = useAuth();
  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const jobsQuery = useQuery({
    queryKey: ["org", "jobs"],
    queryFn: ({ signal }) => listOrgJobs(signal),
  });
  // The API returns only candidates we have shared with this organization.
  const appsQuery = useQuery({
    queryKey: ["org", "applications", "recent"],
    queryFn: ({ signal }) => listOrgApplications("page=1&limit=100", signal),
  });
  const { query: updatesQuery, markRead } = useNotifications();

  if (orgQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorPanel
        title="Could not load your dashboard"
        message="Check your connection and try again."
        onRetry={() => orgQuery.refetch()}
      />
    );
  }

  const { organization: org, membership } = orgQuery.data;
  const canVerify = membership.role !== "RECRUITER";
  const reviewNote = org.verifications?.find((v) => v.status === "REJECTED")?.notes;

  const jobs = jobsQuery.data?.data ?? [];
  const apps = appsQuery.data?.data ?? [];
  const appsTotal = appsQuery.data?.meta?.total ?? apps.length;

  const inReview = jobs.filter((j) => j.status === "PENDING_REVIEW").length;
  const live = jobs.filter((j) => j.status === "PUBLISHED");
  const tasks = jobs.flatMap((job) => {
    const task = jobTask(job);
    return task ? [{ job, ...task }] : [];
  });
  const interviews = apps
    .flatMap((app) => {
      const next = nextInterview(app.interviews, appsQuery.dataUpdatedAt);
      return next ? [{ ...next, app }] : [];
    })
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const waiting = apps.filter((a) => a.status === "SHORTLISTED" && !a.outcome).length;

  const stats = [
    {
      label: "Live jobs",
      value: jobsQuery.data ? live.length : undefined,
      note: inReview > 0 ? `${inReview} waiting for our review` : "",
      href: "/org/jobs",
    },
    {
      label: "Candidates sent to you",
      value: appsQuery.data ? appsTotal : undefined,
      note: waiting > 0 ? `${waiting} waiting for your next step` : "",
      href: "/org/applications",
    },
    {
      label: "Interviews coming up",
      value: appsQuery.data ? interviews.length : undefined,
      note: "",
      href: "/org/applications?status=INTERVIEW",
    },
    {
      label: "People hired",
      value: appsQuery.data
        ? apps.filter((a) => ["SELECTED", "JOINED"].includes(a.outcome?.status ?? a.status)).length
        : undefined,
      note: "Selected or joined",
      href: "/org/applications?status=SELECTED",
    },
  ];

  return (
    <div className="space-y-3">
      <PageHeader
        title={org.name}
        description={[org.industry?.name, org.industrialArea?.name].filter(Boolean).join(", ")}
        badge={<StatusBadge status={org.verificationStatus} />}
        actions={
          <Button asChild size="lg" variant="yellow">
            <Link href="/org/jobs/new">Post a job</Link>
          </Button>
        }
      />

      {(org.verificationStatus === "UNVERIFIED" || org.verificationStatus === "REJECTED") && (
        <Notice
          tone="warn"
          title={
            org.verificationStatus === "REJECTED"
              ? "We could not verify your organization"
              : "Verify your organization to post jobs"
          }
          action={
            canVerify ? (
              <Button asChild>
                <Link href="/org/verification">
                  {org.verificationStatus === "REJECTED" ? "Send it again" : "Start verification"}
                </Link>
              </Button>
            ) : undefined
          }
        >
          {org.verificationStatus === "REJECTED" && reviewNote
            ? reviewNote
            : "You can write drafts now. They go live after we have checked your documents."}
          {!canVerify && " Ask an owner or admin of your account to do this."}
        </Notice>
      )}
      {org.verificationStatus === "PENDING" && (
        <Notice title="We are checking your documents">
          You can write drafts now and send them for review once you are verified.
        </Notice>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="panel group block p-5 transition-colors hover:bg-(--ink) hover:text-white"
          >
            <p className="font-semibold">{stat.label}</p>
            <p className="display mt-2 text-[3rem] leading-none tabular-nums sm:text-[3.5rem]">
              {stat.value ?? "–"}
            </p>
            <p className="mt-2 text-sm text-text-secondary group-hover:text-white">
              {stat.note || " "}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-3">
          <Panel
            title="Newest candidates"
            description="We screened each of these people before sharing them with you."
            actions={
              <Link href="/org/applications" className="link">
                See all
              </Link>
            }
          >
            {appsQuery.isLoading ? (
              <ListSkeleton rows={3} />
            ) : appsQuery.isError ? (
              <ErrorPanel
                title="Could not load candidates"
                message="Check your connection and try again."
                onRetry={() => appsQuery.refetch()}
              />
            ) : apps.length === 0 ? (
              <p className="text-text-secondary">
                Nobody yet. When someone applies and passes our screening, they appear here.
              </p>
            ) : (
              <ul className="-my-2 divide-y divide-border">
                {apps.slice(0, 6).map((app) => (
                  <li
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/org/applications/${app.id}`}
                        className="text-lg font-bold underline-offset-4 hover:underline"
                      >
                        {app.candidate?.fullName ?? "Candidate"}
                      </Link>
                      <p className="text-sm text-text-secondary">
                        {[
                          app.candidate?.designation,
                          yearsLabel(app.candidate?.totalExperienceYears),
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p className="text-sm text-muted-fg">For {app.job?.title}</p>
                    </div>
                    <StatusBadge status={app.outcome?.status ?? app.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Live jobs"
            actions={
              <Link href="/org/jobs" className="link">
                See all jobs
              </Link>
            }
          >
            {jobsQuery.isLoading ? (
              <ListSkeleton rows={2} />
            ) : jobsQuery.isError ? (
              <ErrorPanel
                title="Could not load your jobs"
                message="Check your connection and try again."
                onRetry={() => jobsQuery.refetch()}
              />
            ) : live.length === 0 ? (
              <p className="text-text-secondary">You have no live jobs.</p>
            ) : (
              <ul className="-my-2 divide-y divide-border">
                {live.slice(0, 6).map((job) => {
                  const sent = apps.filter((a) => a.job?.id === job.id).length;
                  return (
                    <li
                      key={job.id}
                      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/org/jobs/${job.id}`}
                          className="font-bold underline-offset-4 hover:underline"
                        >
                          {job.title}
                        </Link>
                        <p className="text-sm text-muted-fg">
                          {[
                            job.location?.name,
                            job.closingDate && `closes ${formatShortDate(job.closingDate)}`,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                      <p className="text-sm tabular-nums">
                        {sent} {sent === 1 ? "candidate" : "candidates"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <div className="grid min-w-0 gap-3">
          {interviews.length > 0 && (
            <section className="on-dark rounded-xl bg-(--graphite) p-5 text-white sm:p-7">
              <h2 className="text-xl font-bold">Interviews coming up</h2>
              <ul className="mt-3 divide-y divide-white/20">
                {interviews.slice(0, 4).map((iv) => (
                  <li key={iv.id} className="py-3 last:pb-0">
                    <p data-visual-mask className="text-lg font-bold tabular-nums">
                      {formatDateTime(iv.scheduledAt)}
                    </p>
                    <Link
                      href={`/org/applications/${iv.app.id}`}
                      className="underline decoration-white/50 underline-offset-4 hover:decoration-white"
                    >
                      {iv.app.candidate?.fullName}
                    </Link>
                    <p className="text-sm text-[#c9cdd2]">
                      {interviewModeLabel(iv.mode)}, {iv.app.job?.title}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tasks.length > 0 && (
            <Panel title="Jobs to finish">
              <ul className="-my-2 divide-y divide-border">
                {tasks.slice(0, 5).map(({ job, text, action, href }) => (
                  <li key={job.id} className="py-4">
                    <p className="font-bold">{job.title}</p>
                    <p className="text-sm text-text-secondary">{text}</p>
                    <Link href={href} className="link mt-1 inline-block">
                      {action}
                      <span className="sr-only">: {job.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Updates">
            {updatesQuery.isError ? (
              <ErrorPanel
                title="Could not load updates"
                message="Check your connection and try again."
                onRetry={() => updatesQuery.refetch()}
              />
            ) : !updatesQuery.data?.length ? (
              <p className="text-text-secondary">We will tell you here when something changes.</p>
            ) : (
              <ul className="-my-4 divide-y divide-border">
                {updatesQuery.data.slice(0, 4).map((n) => (
                  <li key={n.id}>
                    <NotificationItem
                      notification={n}
                      role={user?.role}
                      onRead={(id) => markRead.mutate([id])}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
