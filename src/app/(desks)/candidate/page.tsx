"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { nextInterview, OPEN_STATUSES, StageBar } from "@/components/applications/parts";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { NotificationItem, useNotifications } from "@/components/ui/notification-bell";
import { Notice, PageHeader, Panel } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { listMyApplications } from "@/lib/api/applications";
import { resendVerification } from "@/lib/api/auth";
import { getMyCandidateProfile } from "@/lib/api/candidates";
import { errorText } from "@/lib/api/client";
import { listResumes } from "@/lib/api/resumes";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { interviewModeLabel, noticeLabel, yearsLabel } from "@/lib/labels";

function Count({
  href,
  label,
  value,
  note,
}: {
  href: string;
  label: string;
  value: number | undefined;
  note: string;
}) {
  return (
    <Link
      href={href}
      className="panel group block p-5 transition-colors hover:bg-(--ink) hover:text-white"
    >
      <p className="font-semibold">{label}</p>
      <p className="display mt-2 text-[3.5rem] leading-none tabular-nums">{value ?? "–"}</p>
      <p className="mt-2 text-sm text-text-secondary group-hover:text-white">{note}</p>
    </Link>
  );
}

export default function CandidateDashboardPage() {
  const { user } = useAuth();
  const [resending, setResending] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["candidate", "profile"],
    queryFn: ({ signal }) => getMyCandidateProfile(signal),
  });
  const resumesQuery = useQuery({
    queryKey: ["candidate", "resumes"],
    queryFn: ({ signal }) => listResumes(signal),
  });
  const appsQuery = useQuery({
    queryKey: ["candidate", "applications", "recent"],
    queryFn: ({ signal }) => listMyApplications("page=1&limit=100", signal),
  });
  const { query: updatesQuery, markRead } = useNotifications();

  const profile = profileQuery.data;
  const applications = appsQuery.data?.data;
  const readyResumes = resumesQuery.data?.filter((r) => r.status === "READY").length;
  const checking = resumesQuery.data?.filter((r) => r.status === "QUARANTINED").length ?? 0;
  const open = applications?.filter((a) => OPEN_STATUSES.includes(a.status));
  const shortlisted = applications?.filter((a) =>
    ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(a.status),
  );

  const interview = (applications ?? [])
    .flatMap((app) => {
      const next = nextInterview(app.interviews, appsQuery.dataUpdatedAt);
      return next ? [{ ...next, app }] : [];
    })
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0];

  const missing =
    profile && resumesQuery.data
      ? [
          !readyResumes && { label: "Upload a resume", href: "/candidate/resumes" },
          !(profile.designation && profile.totalExperienceYears != null) && {
            label: "Add your job and experience",
            href: "/candidate/profile",
          },
          !(profile.department || profile.departmentId) && {
            label: "Choose your department",
            href: "/candidate/profile",
          },
          !(profile.qualification || profile.qualificationId) && {
            label: "Choose your qualification",
            href: "/candidate/profile",
          },
          !profile.skills?.length && { label: "Choose your skills", href: "/candidate/profile" },
          !profile.preferredLocationIds?.length && {
            label: "Choose where you want to work",
            href: "/candidate/profile",
          },
          !profile.currentCity && { label: "Add your city", href: "/candidate/profile" },
        ].filter((step) => step !== false)
      : [];

  const summary = profile
    ? [
        profile.designation,
        profile.totalExperienceYears != null &&
          `${yearsLabel(profile.totalExperienceYears)} of experience`,
        profile.noticePeriodDays ? `${noticeLabel(profile.noticePeriodDays)} notice` : null,
        profile.currentCity,
      ].filter(Boolean)
    : [];

  async function handleResend() {
    if (!user?.email) return;
    setResending(true);
    try {
      await resendVerification(user.email);
      toast.success("Email sent. Check your inbox.");
    } catch (err) {
      toast.error(errorText(err, "Could not send the email."));
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title={profile?.fullName ? `Hello, ${profile.fullName}` : "Your dashboard"}
        description={summary.length > 0 ? summary.join(", ") : undefined}
        actions={
          <Button asChild size="lg" variant="yellow">
            <Link href="/jobs">Find jobs</Link>
          </Button>
        }
      />

      {user && !user.emailVerifiedAt && (
        <Notice
          tone="warn"
          title="Please verify your email"
          action={
            <Button type="button" variant="secondary" loading={resending} onClick={handleResend}>
              Send the email again
            </Button>
          }
        >
          Open the link we sent to {user.email}. We use this address for interview updates.
        </Notice>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Count
          href="/candidate/applications"
          label="Applications in progress"
          value={open?.length}
          note={
            appsQuery.data
              ? `${appsQuery.data.meta?.total ?? applications?.length} sent in total`
              : ""
          }
        />
        <Count
          href="/candidate/applications"
          label="Shortlisted"
          value={shortlisted?.length}
          note="Shared with the employer"
        />
        <Count
          href="/candidate/resumes"
          label="Resumes ready"
          value={readyResumes}
          note={checking > 0 ? `${checking} still being checked` : "You can keep up to 5"}
        />
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Your applications"
          actions={
            <Link href="/candidate/applications" className="link">
              See all
            </Link>
          }
        >
          {appsQuery.isLoading ? (
            <ListSkeleton rows={3} />
          ) : appsQuery.isError ? (
            <ErrorPanel
              title="Could not load your applications"
              message="Check your connection and try again."
              onRetry={() => appsQuery.refetch()}
            />
          ) : !applications?.length ? (
            <div>
              <p className="max-w-[46ch] text-text-secondary">
                You have not applied for a job yet. Find one that fits and send your resume in a few
                taps.
              </p>
              <Button asChild className="mt-4">
                <Link href="/jobs">Find jobs</Link>
              </Button>
            </div>
          ) : (
            <ul className="-my-2 divide-y divide-border">
              {applications.slice(0, 6).map((app) => (
                <li key={app.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <Link
                        href={`/candidate/applications/${app.id}`}
                        className="text-lg font-bold underline-offset-4 hover:underline"
                      >
                        {app.job?.title ?? "Application"}
                      </Link>
                      <p className="text-sm text-text-secondary">
                        {[app.job?.organization?.name, app.job?.location?.name]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="max-w-sm flex-1">
                      <StageBar status={app.status} />
                    </div>
                    <p data-visual-mask className="ml-auto text-sm text-muted-fg tabular-nums">
                      Applied {formatShortDate(app.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid gap-3">
          {interview && (
            <section className="on-dark rounded-xl bg-(--graphite) p-5 text-white sm:p-7">
              <h2 className="font-semibold">Your next interview</h2>
              <p data-visual-mask className="display mt-3 text-3xl">
                {formatDateTime(interview.scheduledAt)}
              </p>
              <p className="mt-3">
                {interview.app.job?.title}, {interview.app.job?.organization?.name}
              </p>
              <p className="mt-1 break-words text-[#c9cdd2]">
                {[interviewModeLabel(interview.mode), interview.location]
                  .filter(Boolean)
                  .join(": ")}
              </p>
              <Button asChild className="mt-5 bg-white text-(--ink) hover:bg-(--safety-yellow)">
                <Link href={`/candidate/applications/${interview.app.id}`}>See the details</Link>
              </Button>
            </section>
          )}

          {missing.length > 0 && (
            <Panel
              title="Finish your profile"
              description="We read your profile when we screen you. A full one is easier to shortlist."
            >
              <ul className="space-y-2">
                {missing.map((step) => (
                  <li key={step.label}>
                    <Link href={step.href} className="link">
                      {step.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Updates">
            {updatesQuery.isLoading ? (
              <div className="h-20 animate-pulse rounded-lg bg-(--bg-canvas)" />
            ) : updatesQuery.isError ? (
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
