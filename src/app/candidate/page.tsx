"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  CalendarBlank,
  CheckCircle,
  EnvelopeSimple,
  FilePdf,
  LockKey,
  UploadSimple,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getMyCandidateProfile } from "@/lib/api/candidates";
import { listResumes } from "@/lib/api/resumes";
import { listMyApplications } from "@/lib/api/applications";
import { listNotifications, markNotificationRead } from "@/lib/api/notifications";
import { resendVerification } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { formatBytes, formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { cn } from "@/lib/cn";

const STAGE_LABELS = ["Applied", "Screening", "Shortlisted", "Interview / Outcome"];

function applicationStageIndex(status: string): number {
  switch (status) {
    case "APPLIED":
      return 0;
    case "UNDER_SCREENING":
    case "ON_HOLD":
      return 1;
    case "SHORTLISTED":
      return 2;
    case "INTERVIEW":
    case "SELECTED":
    case "JOINED":
    case "OFFER_DECLINED":
    case "REJECTED":
    case "NOT_SHORTLISTED":
    case "CLOSED":
      return 3;
    default:
      return 0;
  }
}

export default function CandidateDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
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
    queryKey: ["candidate", "applications"],
    queryFn: ({ signal }) => listMyApplications("page=1&limit=20", signal),
  });
  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => listNotifications(signal),
  });

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const profile = profileQuery.data;
  const resumes = resumesQuery.data ?? [];
  const applications = appsQuery.data?.data ?? [];
  const notifications = notificationsQuery.data ?? [];

  const readyResumes = resumes.filter((r) => r.status === "READY");
  const quarantinedResumes = resumes.filter((r) => r.status === "QUARANTINED");
  const shortlistedCount = applications.filter((a) =>
    ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(a.status),
  ).length;

  const upcomingInterviews = applications
    .flatMap((a) =>
      (a.interviews ?? []).map((iv) => ({
        ...iv,
        applicationId: a.id,
        jobTitle: a.job?.title ?? "Role",
        orgName: a.job?.organization?.name ?? "Hiring organization",
      })),
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );

  // Deterministic readiness checklist from existing profile + resume fields
  const checks = [
    { label: "Full name & city", ok: Boolean(profile?.fullName && profile?.currentCity), href: "/candidate/profile" },
    { label: "Current role & experience", ok: Boolean(profile?.designation && profile?.totalExperienceYears != null), href: "/candidate/profile" },
    { label: "Department & qualification", ok: Boolean(profile?.departmentId || profile?.department), href: "/candidate/profile" },
    { label: "Skills selected", ok: (profile?.skills?.length ?? 0) > 0, href: "/candidate/profile" },
    { label: "Preferred Gujarat belts", ok: (profile?.preferredLocationIds?.length ?? 0) > 0, href: "/candidate/profile" },
    { label: "READY resume uploaded", ok: readyResumes.length > 0, href: "/candidate/resumes" },
  ];
  const completedChecks = checks.filter((c) => c.ok).length;
  const completenessPct = Math.round((completedChecks / checks.length) * 100);
  const firstMissing = checks.find((c) => !c.ok);

  async function handleResendVerification() {
    if (!user?.email) return;
    setResending(true);
    try {
      await resendVerification(user.email);
      toast.success("Verification email requested. Check your inbox.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Unable to resend verification.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-7">
      {/* Editorial Career Dossier Masthead */}
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
            Candidate Career Dossier
            {profile?.currentCity ? ` · ${profile.currentCity}, Gujarat` : ""}
          </p>
          <h1 className="mt-1.5 font-display text-3xl leading-[1.1] text-text sm:text-4xl">
            {profile?.fullName
              ? `Welcome back, ${profile.fullName}.`
              : "Your Career Dossier"}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            {profile?.designation ? (
              <>
                <span className="font-medium text-text">{profile.designation}</span>
                {profile.totalExperienceYears != null
                  ? ` · ${profile.totalExperienceYears} yrs exp`
                  : ""}
                {profile.noticePeriodDays != null
                  ? ` · ${profile.noticePeriodDays}d notice`
                  : ""}
              </>
            ) : (
              "Track screened applications, manage resumes, and keep your industrial profile current."
            )}
          </p>
        </div>

        <Button asChild size="md" className="w-full sm:w-auto">
          <Link href="/jobs">
            Browse open roles
            <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      {/* Unverified Email Banner */}
      {user && !user.emailVerifiedAt && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-warn/35 bg-warn-soft p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <EnvelopeSimple size={20} weight="duotone" className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-text">Verify your email address</p>
              <p className="text-xs text-text-secondary">
                Confirm <span className="font-medium">{user.email}</span> so you receive interview and screening updates.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={resending}
            onClick={handleResendVerification}
          >
            Resend verification
          </Button>
        </div>
      )}

      {/* Unified 4-Cell Ruled Dossier Summary Strip */}
      <section
        aria-label="Dossier summary metrics"
        className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        <Link
          href={firstMissing?.href ?? "/candidate/profile"}
          className="group flex flex-col justify-between p-4 transition-colors hover:bg-elevated sm:p-5"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Profile Readiness
          </span>
          <div className="mt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-semibold text-text tabular-nums">
                {completenessPct}%
              </span>
              {completenessPct < 100 && (
                <span className="text-xs font-semibold text-accent group-hover:underline">
                  Complete →
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${completenessPct}%` }}
              />
            </div>
          </div>
        </Link>

        <Link
          href="/candidate/applications"
          className="flex flex-col justify-between border-l border-border p-4 transition-colors hover:bg-elevated sm:p-5 lg:border-l-0"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Active Applications
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-text tabular-nums">
              {applications.length}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Submitted with v1.0 consent</p>
          </div>
        </Link>

        <Link
          href="/candidate/applications"
          className="flex flex-col justify-between p-4 transition-colors hover:bg-elevated sm:p-5"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Shortlisted / Interview
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-trust tabular-nums">
              {shortlistedCount}
            </p>
            <p className="mt-1 text-xs text-muted-fg">Released to hiring desks</p>
          </div>
        </Link>

        <Link
          href="/candidate/resumes"
          className="flex flex-col justify-between border-l border-border p-4 transition-colors hover:bg-elevated sm:p-5 lg:border-l-0"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
            Resume Vault
          </span>
          <div className="mt-3">
            <p className="text-2xl font-semibold text-text tabular-nums">
              {readyResumes.length} <span className="text-sm font-normal text-muted-fg">/ 5 READY</span>
            </p>
            <p className="mt-1 text-xs text-muted-fg">
              {quarantinedResumes.length > 0
                ? `${quarantinedResumes.length} security scan pending`
                : "Available for applying"}
            </p>
          </div>
        </Link>
      </section>

      {/* Main Asymmetric 7 / 5 Career Dossier Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT 7 COLS: Application Ledger & Profile Completion */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3.5">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                  Application Ledger
                </h2>
                <p className="mt-0.5 text-xs text-muted-fg">
                  Track each role through operations review, shortlist release, and interviews.
                </p>
              </div>
              <Link
                href="/candidate/applications"
                className="shrink-0 text-xs font-semibold text-accent hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="mt-4">
              {appsQuery.isLoading ? (
                <ListSkeleton rows={3} />
              ) : appsQuery.isError ? (
                <ErrorPanel
                  message="Could not load your applications."
                  onRetry={() => appsQuery.refetch()}
                />
              ) : applications.length === 0 ? (
                <EmptyPanel
                  title="Your career dossier is ready for your first role"
                  body="Upload a clean PDF or DOCX resume, then apply to verified chemical and manufacturing openings across Ankleshwar, Panoli, Jhagadia, and Dahej."
                  action={
                    <div className="flex flex-wrap gap-2">
                      {readyResumes.length === 0 && (
                        <Button asChild size="sm" variant="secondary">
                          <Link href="/candidate/resumes">1. Upload resume</Link>
                        </Button>
                      )}
                      <Button asChild size="sm">
                        <Link href="/jobs">Browse verified roles</Link>
                      </Button>
                    </div>
                  }
                />
              ) : (
                <ul className="divide-y divide-border">
                  {applications.slice(0, 5).map((app) => {
                    const stageIdx = applicationStageIndex(app.status);
                    return (
                      <li key={app.id} className="py-4 first:pt-0 last:pb-0">
                        <Link
                          href={`/candidate/applications/${app.id}`}
                          className="group block"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-text transition-colors group-hover:text-accent">
                                {app.job?.title ?? "Application"}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-fg">
                                {app.job?.organization?.name ?? "Verified organization"}
                                {app.job?.location?.name ? ` · ${app.job.location.name}` : ""}
                                {app.createdAt ? (
                                  <span data-visual-mask>
                                    {` · Applied ${formatShortDate(app.createdAt)}`}
                                  </span>
                                ) : null}
                              </p>
                            </div>
                            <StatusBadge status={app.status} />
                          </div>

                          {/* Inline 4-Milestone Progress Track */}
                          <div className="mt-3 hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                            {STAGE_LABELS.map((label, idx) => {
                              const done = idx <= stageIdx;
                              const current = idx === stageIdx;
                              return (
                                <div key={label} className="flex flex-1 items-center gap-1.5">
                                  <span
                                    className={cn(
                                      "h-1.5 flex-1 rounded-full",
                                      current
                                        ? "bg-accent"
                                        : done
                                          ? "bg-trust"
                                          : "bg-subtle",
                                    )}
                                  />
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-fg">
                            <span>
                              Stage {stageIdx + 1} of 4 · {STAGE_LABELS[stageIdx]}
                            </span>
                            {app.resume?.fileName && (
                              <span className="truncate font-mono-code">
                                {app.resume.fileName}
                              </span>
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* Collapsible Profile Completion Checklist (hidden when 100%) */}
          {!profileQuery.isLoading && completenessPct < 100 && (
            <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                    Profile Completion Checklist
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-fg">
                    Complete profiles help IndustryHires operations review your background faster.
                  </p>
                </div>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/candidate/profile">Edit profile</Link>
                </Button>
              </div>
              <ul className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                {checks.map((c) => (
                  <li key={c.label}>
                    <Link
                      href={c.href}
                      className={cn(
                        "flex items-center gap-2 rounded-md border px-3 py-2 transition-colors",
                        c.ok
                          ? "border-trust/20 bg-trust-soft/60 text-trust"
                          : "border-border bg-canvas text-text-secondary hover:border-accent",
                      )}
                    >
                      <CheckCircle
                        size={15}
                        weight={c.ok ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                      <span>{c.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* RIGHT 5 COLS: Interviews, Resume Vault Preview & Notifications */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          {/* Upcoming Interviews */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Scheduled Interviews
              </h2>
              <CalendarBlank size={16} className="text-accent" aria-hidden="true" />
            </div>

            <div className="mt-4">
              {upcomingInterviews.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border-strong/70 bg-canvas/60 p-4 text-xs leading-relaxed text-muted-fg">
                  No interviews scheduled yet. When a hiring team schedules an
                  interview for a shortlisted application, date, mode, and venue
                  details will appear here.
                </p>
              ) : (
                <ul className="space-y-3">
                  {upcomingInterviews.slice(0, 3).map((iv) => (
                    <li
                      key={iv.id}
                      className="rounded-lg border border-accent-graphic/35 bg-elevated p-3.5"
                    >
                      <Link
                        href={`/candidate/applications/${iv.applicationId}`}
                        className="block"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            data-visual-mask
                            className="font-mono-code text-[11px] font-medium text-accent tabular-nums"
                          >
                            {formatDateTime(iv.scheduledAt)}
                          </span>
                          <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase text-accent-soft-fg">
                            {iv.mode.replace("_", " ")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-text hover:text-accent">
                          {iv.jobTitle}
                        </p>
                        <p className="text-xs text-muted-fg">{iv.orgName}</p>
                        {iv.location && (
                          <p className="mt-1.5 text-xs text-text-secondary">
                            {iv.location}
                          </p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Resume Library Preview */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Resume Library ({resumes.length}/5)
              </h2>
              <Link
                href="/candidate/resumes"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Manage
              </Link>
            </div>

            <div className="mt-4">
              {resumesQuery.isLoading ? (
                <ListSkeleton rows={2} />
              ) : resumes.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border-strong/70 bg-canvas/60 p-4 text-xs text-muted-fg">
                  No resumes uploaded yet. Upload a PDF, DOC, or DOCX resume to apply to roles.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {resumes.slice(0, 3).map((res) => (
                    <li key={res.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <FilePdf
                            size={18}
                            weight="duotone"
                            className="mt-0.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-text">
                              {res.fileName}
                            </p>
                            <p className="mt-0.5 font-mono-code text-[11px] text-muted-fg tabular-nums">
                              {formatBytes(res.sizeBytes)}
                              {res.isDefault ? " · PRIMARY" : ""}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={res.status} />
                      </div>
                      {res.status === "QUARANTINED" && (
                        <p className="mt-2 flex items-center gap-1.5 rounded bg-warn-soft px-2.5 py-1.5 text-[11px] text-warn">
                          <LockKey size={13} aria-hidden="true" />
                          Security scan pending — cannot be attached until READY.
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <Button asChild variant="secondary" size="sm" className="mt-4 w-full">
                <Link href="/candidate/resumes">
                  <UploadSimple size={14} weight="bold" aria-hidden="true" />
                  {resumes.length < 5
                    ? `Upload resume (${5 - resumes.length} slots left)`
                    : "Manage resume vault"}
                </Link>
              </Button>
            </div>
          </section>

          {/* Recent Updates (Notifications) */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Recent Updates
              </h2>
              <Bell size={16} className="text-muted-fg" aria-hidden="true" />
            </div>

            <div className="mt-4">
              {notifications.length === 0 ? (
                <p className="text-xs text-muted-fg">
                  Status changes, interview schedules, and resume updates appear here.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {notifications.slice(0, 4).map((n) => {
                    const unread = !n.readAt;
                    return (
                      <li key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-text">
                              {unread && (
                                <span
                                  aria-label="Unread"
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                />
                              )}
                              <span className="truncate">{n.title}</span>
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-text-secondary">
                              {n.body}
                            </p>
                          </div>
                          {unread && (
                            <button
                              type="button"
                              onClick={() => markRead.mutate(n.id)}
                              className="shrink-0 text-[11px] font-semibold text-accent hover:underline cursor-pointer"
                            >
                              Read
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
