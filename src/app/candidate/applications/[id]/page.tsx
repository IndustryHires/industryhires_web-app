"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  FilePdf,
  MapPin,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { getMyApplication } from "@/lib/api/applications";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { ApiError } from "@/lib/api/client";
import { formatBytes, formatDateTime, formatShortDate } from "@/lib/jobs-format";

export default function CandidateApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const appId = params.id;

  const query = useQuery({
    queryKey: ["candidate", "application", appId],
    queryFn: ({ signal }) => getMyApplication(appId, signal),
    enabled: Boolean(appId),
  });

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        message="Unable to load this application."
        onRetry={() => query.refetch()}
      />
    );
  }

  const app = query.data;

  async function handleDownloadResume() {
    const resumeId = app.resume?.resumeId;
    if (!resumeId) {
      toast.error("Resume download reference is unavailable.");
      return;
    }
    try {
      const { url } = await getResumeDownloadUrl(resumeId, app.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not open resume.");
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/candidate/applications"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to My Applications
      </Link>

      {/* Header */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-text">
                {app.job?.title ?? "Application"}
              </h1>
              <StatusBadge status={app.status} />
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              {app.job?.organization?.name ?? "Verified Organization"}
              {app.job?.location?.name ? ` · ${app.job.location.name}, Gujarat` : ""}
            </p>
            {app.createdAt && (
              <p data-visual-mask className="mt-2 text-xs text-muted-fg tabular-nums">
                Submitted on {formatDateTime(app.createdAt)}
              </p>
            )}
          </div>
          {app.job?.id && (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/jobs/${app.job.id}`}>View role listing</Link>
            </Button>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Left: Timeline & Interviews */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              Application Timeline
            </h2>
            <div className="mt-5">
              {app.history && app.history.length > 0 ? (
                <Timeline>
                  {app.history.map((h, i) => (
                    <TimelineItem
                      key={h.id}
                      active={i === app.history!.length - 1}
                      title={<StatusBadge status={h.toStatus} />}
                      timestamp={formatDateTime(h.createdAt)}
                      description={h.reason || undefined}
                    />
                  ))}
                </Timeline>
              ) : (
                <p className="text-xs text-muted-fg">No status history recorded yet.</p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              Interviews
            </h2>
            <div className="mt-4">
              {app.interviews && app.interviews.length > 0 ? (
                <ul className="space-y-3">
                  {app.interviews.map((iv) => (
                    <li
                      key={iv.id}
                      className="rounded-xl border border-border bg-canvas p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text">
                          <CalendarBlank size={16} className="text-accent" aria-hidden="true" />
                          <span data-visual-mask>{formatDateTime(iv.scheduledAt)}</span>
                        </span>
                        <span className="flex flex-wrap items-center gap-2">
                          {iv.status && <StatusBadge status={iv.status} />}
                          <span className="rounded-full border border-accent/25 bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                            {iv.mode.replace("_", " ")}
                          </span>
                        </span>
                      </div>
                      {iv.location && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-text-secondary">
                          <MapPin size={14} className="text-muted-fg" aria-hidden="true" />
                          {iv.location}
                        </p>
                      )}
                      {iv.notes && (
                        <p className="mt-2 text-xs leading-relaxed text-muted-fg">
                          {iv.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-fg">
                  No interviews have been scheduled yet.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Right: Hiring Outcome + Attached Resume Snapshot */}
        <div className="space-y-6">
          {app.outcome && (
            <section className="rounded-xl border border-trust/30 bg-trust-soft/50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-text">
                <CheckCircle size={18} weight="fill" className="text-trust" aria-hidden="true" />
                Hiring Outcome
              </div>
              <div className="mt-3">
                <StatusBadge status={app.outcome.status} />
              </div>
              {app.outcome.offerDate && (
                <p className="mt-3 text-xs text-text-secondary">
                  Offer date: <strong>{formatShortDate(app.outcome.offerDate)}</strong>
                </p>
              )}
              {app.outcome.joiningDate && (
                <p className="mt-1 text-xs text-text-secondary">
                  Joining date: <strong>{formatShortDate(app.outcome.joiningDate)}</strong>
                </p>
              )}
              {app.outcome.notes && (
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  {app.outcome.notes}
                </p>
              )}
            </section>
          )}

          <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <h2 className="font-display text-sm font-bold text-text">
              Attached Resume Snapshot
            </h2>
            <p className="mt-1 text-xs text-muted-fg">
              Immutable snapshot captured when you applied.
            </p>
            {app.resume ? (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-canvas p-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FilePdf size={20} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text">
                      {app.resume.fileName ?? "Resume"}
                    </p>
                    <p className="text-[11px] text-muted-fg tabular-nums">
                      {formatBytes(app.resume.sizeBytes)}
                    </p>
                  </div>
                </div>
                {app.resume.resumeId && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleDownloadResume}
                  >
                    <DownloadSimple size={14} aria-hidden="true" />
                    Open
                  </Button>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-fg">No resume snapshot found.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
