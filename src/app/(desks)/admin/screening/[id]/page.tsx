"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle,
  DownloadSimple,
  Eye,
  FilePdf,
  Info,
  ListBullets,
  LockKey,
  PaperPlaneTilt,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import {
  addScreeningNote,
  getAdminApplication,
  listAdminApplications,
  releaseApplication,
  updateScreening,
} from "@/lib/api/admin";
import type { ScreeningDto } from "@/lib/api/applications";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { ApiError } from "@/lib/api/client";
import {
  formatBytes,
  formatDateTime,
  formatInrAmount,
  formatShortDate,
} from "@/lib/jobs-format";
import { employmentStatusLabel, jobSearchStatusLabel } from "@/lib/profile-options";
import { cn } from "@/lib/cn";

type AdminApplication = Awaited<ReturnType<typeof getAdminApplication>>;

type ScreeningOutcomeValue =
  | "UNDER_SCREENING"
  | "SHORTLISTED"
  | "ON_HOLD"
  | "NOT_SHORTLISTED";

function initialOutcome(val?: string | null): ScreeningOutcomeValue {
  if (
    val === "UNDER_SCREENING" ||
    val === "SHORTLISTED" ||
    val === "ON_HOLD" ||
    val === "NOT_SHORTLISTED"
  ) {
    return val;
  }
  return "UNDER_SCREENING";
}

type InterestedInJob = "YES" | "NO" | "UNKNOWN";
type WhatsappStatus = NonNullable<ScreeningDto["whatsappFollowUpStatus"]>;

const WHATSAPP_OPTIONS: { value: WhatsappStatus; label: string }[] = [
  { value: "NOT_NEEDED", label: "Not needed" },
  { value: "MESSAGE_SENT", label: "Message sent" },
  { value: "AWAITING_REPLY", label: "Awaiting reply" },
  { value: "REPLIED", label: "Replied" },
  { value: "NO_RESPONSE", label: "No response" },
];

/** ISO string -> value for <input type="datetime-local"> in the browser's timezone. */
function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function QueueList({
  currentId,
  items,
  onSelect,
}: {
  currentId: string;
  items: AdminApplication[];
  onSelect?: () => void;
}) {
  if (items.length === 0) {
    return (
      <p className="p-4 text-xs text-muted-fg">No applications in queue.</p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const active = item.id === currentId;
        const released = (item.releases?.length ?? 0) > 0;
        return (
          <li key={item.id}>
            <Link
              href={`/admin/screening/${item.id}`}
              onClick={onSelect}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative block px-3.5 py-3 transition-colors",
                active
                  ? "bg-elevated before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-accent"
                  : "hover:bg-surface/80",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-xs font-semibold text-text">
                  {item.candidate?.fullName ?? "Candidate"}
                </p>
                {released && (
                  <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-soft-fg">
                    Released
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11px] text-muted-fg">
                {item.job?.title ?? "Role"}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <StatusBadge status={item.status} className="text-[10px] px-2 py-0" />
                <span
                  data-visual-mask
                  className="font-mono-code text-[10px] text-muted-fg tabular-nums"
                >
                  {formatShortDate(item.createdAt)}
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function AdminScreeningWorkbenchPage() {
  const params = useParams<{ id: string }>();
  const appId = params.id;

  const appQuery = useQuery({
    queryKey: ["admin", "application", appId],
    queryFn: ({ signal }) => getAdminApplication(appId, signal),
    enabled: Boolean(appId),
  });

  if (appQuery.isLoading) return <ListSkeleton rows={3} />;
  if (appQuery.isError || !appQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load screening record."
        onRetry={() => appQuery.refetch()}
      />
    );
  }

  return <ScreeningWorkbenchContent key={appQuery.data.id} app={appQuery.data} />;
}

function ScreeningWorkbenchContent({ app }: { app: AdminApplication }) {
  const appId = app.id;
  const queryClient = useQueryClient();
  const sc = app.screening;

  const queueQuery = useQuery({
    queryKey: ["admin", "applications", "workbench-rail"],
    queryFn: ({ signal }) => listAdminApplications("page=1&limit=25", signal),
  });

  const [queueSheetOpen, setQueueSheetOpen] = useState(false);
  const [outcome, setOutcome] = useState<ScreeningOutcomeValue>(() =>
    initialOutcome(sc?.outcome),
  );
  const [relevantExperience, setRelevantExperience] = useState(
    Boolean(sc?.relevantExperience),
  );
  const [interestConfirmed, setInterestConfirmed] = useState(
    Boolean(sc?.interestConfirmed),
  );
  const [salaryExpectation, setSalaryExpectation] = useState(
    sc?.salaryExpectation != null ? String(sc.salaryExpectation) : "",
  );
  const [noticePeriodDays, setNoticePeriodDays] = useState(
    sc?.noticePeriodDays != null ? String(sc.noticePeriodDays) : "",
  );
  const [callAttempted, setCallAttempted] = useState(Boolean(sc?.callAttempted));
  const [candidateContacted, setCandidateContacted] = useState(
    Boolean(sc?.candidateContacted),
  );
  const [interestedInJob, setInterestedInJob] = useState<InterestedInJob>(
    sc?.interestedInJob ?? "UNKNOWN",
  );
  const [currentJobStatus, setCurrentJobStatus] = useState(
    sc?.currentJobStatus ?? "",
  );
  const [currentSalary, setCurrentSalary] = useState(
    sc?.currentSalary != null ? String(sc.currentSalary) : "",
  );
  const [whatsappStatus, setWhatsappStatus] = useState<WhatsappStatus | "">(
    sc?.whatsappFollowUpStatus ?? "",
  );
  const [lastContactAt, setLastContactAt] = useState(
    toLocalInput(sc?.lastContactAt),
  );
  const [summary, setSummary] = useState(sc?.summary ?? "");

  const [noteBody, setNoteBody] = useState("");
  const [releaseOpen, setReleaseOpen] = useState(false);

  const screenMutation = useMutation({
    mutationFn: () =>
      updateScreening(appId, {
        outcome,
        relevantExperience,
        interestConfirmed,
        salaryExpectation:
          salaryExpectation !== "" ? Number(salaryExpectation) : null,
        noticePeriodDays:
          noticePeriodDays !== "" ? Number(noticePeriodDays) : null,
        currentSalary: currentSalary !== "" ? Number(currentSalary) : null,
        interestedInJob,
        callAttempted,
        candidateContacted,
        currentJobStatus: currentJobStatus.trim() || null,
        whatsappFollowUpStatus: whatsappStatus || null,
        lastContactAt: lastContactAt
          ? new Date(lastContactAt).toISOString()
          : null,
        summary: summary.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "application", appId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
      toast.success("Screening evaluation saved.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not save screening.",
      );
    },
  });

  const noteMutation = useMutation({
    mutationFn: () => addScreeningNote(appId, noteBody.trim()),
    onSuccess: () => {
      setNoteBody("");
      queryClient.invalidateQueries({ queryKey: ["admin", "application", appId] });
      toast.success("Internal screening note added.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not add note.");
    },
  });

  const releaseMutation = useMutation({
    mutationFn: () => releaseApplication(appId),
    onSuccess: () => {
      setReleaseOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "application", appId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
      toast.success("Application released to hiring organization.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not release application.",
      );
    },
  });

  const cand = app.candidate;
  const snapshot = app.profileSnapshot;
  const existingRelease = app.releases?.[0];
  const canRelease =
    !existingRelease &&
    ["SHORTLISTED", "INTERVIEW", "SELECTED"].includes(app.status);
  const shortCode = `APP-${app.id.slice(0, 6).toUpperCase()}`;
  const queueItems = queueQuery.data?.data ?? [];

  async function handleDownloadResume() {
    const resumeId = app.resume?.resumeId;
    if (!resumeId) {
      toast.error("Resume download reference unavailable.");
      return;
    }
    try {
      const { url } = await getResumeDownloadUrl(resumeId, app.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not generate resume link.",
      );
    }
  }

  return (
    <div className="flex min-w-0 gap-6">
      {/* Main Workbench Canvas (first in DOM order for a11y/mobile, right column on xl+) */}
      <div className="min-w-0 flex-1 space-y-6 xl:order-2">
        {/* Top Breadcrumb & Mobile Queue Sheet Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/screening"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg transition-colors hover:text-accent"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to Screening Queue
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-mono-code rounded border border-border bg-surface px-2 py-1 text-[11px] text-muted-fg">
              {shortCode}
            </span>
            <div className="xl:hidden">
              <Sheet open={queueSheetOpen} onOpenChange={setQueueSheetOpen}>
                <SheetTrigger asChild>
                  <Button type="button" size="sm" variant="secondary">
                    <ListBullets size={15} aria-hidden="true" />
                    Queue ({queueItems.length})
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader
                    title="Screening Queue"
                    description="Jump directly to another application"
                  />
                  <div className="flex-1 overflow-y-auto">
                    <QueueList
                      currentId={appId}
                      items={queueItems}
                      onSelect={() => setQueueSheetOpen(false)}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* Calm Mobile Fallback Guidance (< md) */}
        <div className="flex items-start gap-2.5 rounded-lg border border-warn/30 bg-warn-soft/80 p-3 text-xs text-warn md:hidden">
          <Info size={16} weight="fill" className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Compact triage view active. Full side-by-side rubric and release
            controls are optimized for tablet and desktop screens.
          </span>
        </div>

        {/* Candidate Identity & Context Masthead */}
        <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-3xl leading-tight text-text">
                  {cand?.fullName ?? "Candidate"}
                </h1>
                <StatusBadge status={app.status} />
                {existingRelease ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-accent-graphic/35 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-soft-fg">
                    <CheckCircle size={13} weight="fill" aria-hidden="true" />
                    Released
                  </span>
                ) : (
                  <span className="rounded-full border border-border bg-neutral-soft px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                    Hidden from employer (404)
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-text-secondary">
                Applying for{" "}
                <strong className="font-semibold text-text">
                  {app.job?.title}
                </strong>{" "}
                · {app.job?.organization?.name ?? "Organization"}
              </p>
            </div>

            {app.resume?.resumeId && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleDownloadResume}
              >
                <DownloadSimple size={15} aria-hidden="true" />
                Download Resume (120s signed)
              </Button>
            )}
          </div>

          <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
              <dt className="text-[11px] font-medium text-muted-fg">Email / Phone</dt>
              <dd className="mt-0.5 break-all font-medium text-text">
                {cand?.user?.email ?? "—"}
                {cand?.user?.phone ? ` · ${cand.user.phone}` : ""}
              </dd>
            </div>
            <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
              <dt className="text-[11px] font-medium text-muted-fg">
                Designation &amp; City
              </dt>
              <dd className="mt-0.5 font-medium text-text">
                {cand?.designation ?? "—"} · {cand?.currentCity ?? "—"}
              </dd>
            </div>
            <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
              <dt className="text-[11px] font-medium text-muted-fg">Experience</dt>
              <dd className="mt-0.5 font-medium text-text tabular-nums">
                {cand?.totalExperienceYears ?? "—"} yrs total /{" "}
                {cand?.industrialExperienceYears ?? "—"} yrs plant
              </dd>
            </div>
            {cand?.currentSalary != null && (
              <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-muted-fg">
                  Current salary
                </dt>
                <dd className="mt-0.5 font-medium text-text tabular-nums">
                  {formatInrAmount(cand.currentSalary)}
                </dd>
              </div>
            )}
            {cand?.specialization && (
              <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-muted-fg">
                  Specialization
                </dt>
                <dd className="mt-0.5 font-medium text-text">
                  {cand.specialization}
                </dd>
              </div>
            )}
            {cand?.currentEmploymentStatus && (
              <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-muted-fg">
                  Employment status
                </dt>
                <dd className="mt-0.5 font-medium text-text">
                  {employmentStatusLabel(cand.currentEmploymentStatus)}
                </dd>
              </div>
            )}
            {cand?.jobSearchStatus && (
              <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
                <dt className="text-[11px] font-medium text-muted-fg">
                  Job search status
                </dt>
                <dd className="mt-0.5 font-medium text-text">
                  {jobSearchStatusLabel(cand.jobSearchStatus)}
                </dd>
              </div>
            )}
          </dl>

          {cand?.id && (
            <Link
              href={`/admin/candidates/${cand.id}`}
              className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
            >
              Open candidate record →
            </Link>
          )}

          {snapshot && (
            <div className="mt-3.5 rounded-lg border border-border bg-subtle px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-fg">
                Applied-as snapshot
              </p>
              <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-4">
                {(
                  [
                    ["Name", snapshot.fullName],
                    ["Designation", snapshot.designation],
                    ["City", snapshot.currentCity],
                    [
                      "Experience",
                      snapshot.totalExperienceYears != null
                        ? `${snapshot.totalExperienceYears} yrs`
                        : null,
                    ],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] text-muted-fg">{label}</dt>
                    <dd className="mt-0.5 font-medium text-text">
                      {value != null && value !== "" ? String(value) : "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {app.resume && (
            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-lg border border-border bg-elevated px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <FilePdf
                  size={19}
                  weight="duotone"
                  className="shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-text">
                    {app.resume.fileName ?? "Resume"}
                  </p>
                  <p className="font-mono-code text-[11px] text-muted-fg tabular-nums">
                    {formatBytes(app.resume.sizeBytes)} · Immutable apply snapshot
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
                  Open
                </Button>
              )}
            </div>
          )}
        </section>

        {/* 2-Column Operations Split */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT 7 COLS: Private Internal Notes + Audit History */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {/* UNMISTAKABLE PRIVATE INTERNAL NOTES WELL (#E5E1D8 + 3px #7E4E11 border + LockKey) */}
            <section
              aria-labelledby="private-notes-heading"
              className="rounded-xl border border-dashed border-border-strong border-l-[3px] border-l-warn bg-subtle p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LockKey
                    size={18}
                    weight="fill"
                    className="shrink-0 text-warn"
                    aria-hidden="true"
                  />
                  <h2
                    id="private-notes-heading"
                    className="text-sm font-semibold text-text"
                  >
                    Private Internal Notes ({app.notes?.length ?? 0})
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-warn/35 bg-warn-soft px-2 py-0.5 font-mono-code text-[10px] font-medium uppercase tracking-wide text-warn">
                  Internal Only — Never Shown to Employer or Candidate
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteBody.trim()) return;
                  noteMutation.mutate();
                }}
                className="mt-4 space-y-2.5"
              >
                <Field label="Add internal note" htmlFor="screening-note-input">
                  <TextArea
                    id="screening-note-input"
                    rows={3}
                    placeholder="Record call notes, verification caveats, shift preferences, or internal doubts (admin-only)…"
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    className="bg-surface"
                  />
                </Field>
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  loading={noteMutation.isPending}
                  disabled={!noteBody.trim()}
                >
                  Add note
                </Button>
              </form>

              {app.notes && app.notes.length > 0 && (
                <ul className="mt-4 space-y-2.5 border-t border-border-strong/50 pt-4">
                  {app.notes.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-lg border border-border-strong/50 bg-surface p-3 text-xs"
                    >
                      <p className="leading-relaxed text-text">{n.body}</p>
                      <p className="mt-1.5 font-mono-code text-[11px] text-muted-fg">
                        {n.author?.email ?? "Admin"} ·{" "}
                        <span data-visual-mask>{formatDateTime(n.createdAt)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Audit & Status History */}
            <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                  Audit &amp; Application History
                </h2>
                <Link
                  href="/admin/audit-logs"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Open full Audit Logs →
                </Link>
              </div>
              <div className="mt-4">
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
                  <p className="text-xs text-muted-fg">No history entries.</p>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT 5 COLS: Sticky Structured Screening Rubric, Employer Summary & Release Gate */}
          <aside className="min-w-0 space-y-5 lg:col-span-5">
            <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
                Structured Screening Rubric
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  screenMutation.mutate();
                }}
                className="mt-4 space-y-4"
              >
                <Field label="Screening decision" htmlFor="screen-outcome" required>
                  <Select
                    id="screen-outcome"
                    value={outcome}
                    onChange={(e) =>
                      setOutcome(
                        e.target.value as ScreeningOutcomeValue,
                      )
                    }
                  >
                    <option value="UNDER_SCREENING">Under screening</option>
                    <option value="SHORTLISTED">
                      Shortlisted (eligible for release)
                    </option>
                    <option value="ON_HOLD">On hold</option>
                    <option value="NOT_SHORTLISTED">Not shortlisted</option>
                  </Select>
                </Field>

                <div className="space-y-2.5 rounded-lg border border-border bg-canvas p-3.5">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text">
                    <input
                      type="checkbox"
                      checked={callAttempted}
                      onChange={(e) => setCallAttempted(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    Call attempted
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text">
                    <input
                      type="checkbox"
                      checked={candidateContacted}
                      onChange={(e) => setCandidateContacted(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    Candidate contacted
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text">
                    <input
                      type="checkbox"
                      checked={relevantExperience}
                      onChange={(e) => setRelevantExperience(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    Relevant chemical / plant experience verified
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-text">
                    <input
                      type="checkbox"
                      checked={interestConfirmed}
                      onChange={(e) => setInterestConfirmed(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    Candidate availability &amp; interest confirmed
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Interested in job?" htmlFor="screen-interest">
                    <Select
                      id="screen-interest"
                      value={interestedInJob}
                      onChange={(e) =>
                        setInterestedInJob(e.target.value as InterestedInJob)
                      }
                    >
                      <option value="UNKNOWN">Unknown</option>
                      <option value="YES">Yes</option>
                      <option value="NO">No</option>
                    </Select>
                  </Field>
                  <Field label="Current job status" htmlFor="screen-job-status">
                    <TextInput
                      id="screen-job-status"
                      maxLength={120}
                      placeholder="Employed, serving notice…"
                      value={currentJobStatus}
                      onChange={(e) => setCurrentJobStatus(e.target.value)}
                    />
                  </Field>
                  <Field label="Current salary (INR/yr)" htmlFor="screen-cur-sal">
                    <TextInput
                      id="screen-cur-sal"
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="600000"
                      value={currentSalary}
                      onChange={(e) => setCurrentSalary(e.target.value)}
                    />
                  </Field>
                  <Field label="Salary exp (INR/yr)" htmlFor="screen-sal">
                    <TextInput
                      id="screen-sal"
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="750000"
                      value={salaryExpectation}
                      onChange={(e) => setSalaryExpectation(e.target.value)}
                    />
                  </Field>
                  <Field label="Notice (days)" htmlFor="screen-notice">
                    <TextInput
                      id="screen-notice"
                      type="number"
                      min={0}
                      max={180}
                      placeholder="30"
                      value={noticePeriodDays}
                      onChange={(e) => setNoticePeriodDays(e.target.value)}
                    />
                  </Field>
                  <Field label="WhatsApp follow-up" htmlFor="screen-whatsapp">
                    <Select
                      id="screen-whatsapp"
                      value={whatsappStatus}
                      onChange={(e) =>
                        setWhatsappStatus(e.target.value as WhatsappStatus | "")
                      }
                    >
                      <option value="">Not set</option>
                      {WHATSAPP_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Last contact" htmlFor="screen-last-contact">
                    <TextInput
                      id="screen-last-contact"
                      type="datetime-local"
                      value={lastContactAt}
                      onChange={(e) => setLastContactAt(e.target.value)}
                    />
                  </Field>
                </div>

                {/* UNMISTAKABLE EMPLOYER-VISIBLE SCREENING SUMMARY WELL (#FFFFFF + 1.5px Raw Copper + Eye) */}
                <div className="rounded-lg border-[1.5px] border-accent-graphic bg-elevated p-4">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
                      <Eye
                        size={15}
                        weight="fill"
                        className="text-accent"
                        aria-hidden="true"
                      />
                      Employer-Visible Summary
                    </span>
                    <span className="rounded bg-accent-soft px-2 py-0.5 font-mono-code text-[10px] font-medium uppercase text-accent-soft-fg">
                      Shared Upon Release
                    </span>
                  </div>
                  <Field
                    label="Screening summary (visible to employer upon release)"
                    htmlFor="screen-summary"
                  >
                    <TextArea
                      id="screen-summary"
                      rows={4}
                      placeholder="Write a factual summary of verified plant experience, notice period, and fit for the hiring team…"
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                    />
                  </Field>
                </div>

                <Button
                  type="submit"
                  variant="secondary"
                  loading={screenMutation.isPending}
                  className="w-full"
                >
                  Save screening evaluation
                </Button>
              </form>
            </section>

            {/* Consent & Explicit Release Gate */}
            <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-text">
                Consent &amp; Employer Release Gate
              </h3>

              <div className="mt-3 rounded-lg border border-border bg-canvas p-3 text-xs">
                <p className="flex items-center gap-1.5 font-semibold text-trust">
                  <ShieldCheck size={15} weight="fill" aria-hidden="true" />
                  Sharing consent (v1.0) recorded at submission
                </p>
                {app.createdAt && (
                  <p
                    data-visual-mask
                    className="mt-1 font-mono-code text-[11px] text-muted-fg tabular-nums"
                  >
                    Submitted: {formatDateTime(app.createdAt)}
                  </p>
                )}
              </div>

              {existingRelease ? (
                <div className="mt-3.5 rounded-lg border border-trust/30 bg-trust-soft p-3.5 text-xs text-trust">
                  <p className="font-semibold">
                    Released to {app.job?.organization?.name}
                  </p>
                  <p
                    data-visual-mask
                    className="mt-1 font-mono-code text-[11px] text-text-secondary tabular-nums"
                  >
                    {formatDateTime(existingRelease.releasedAt)}
                  </p>
                </div>
              ) : (
                <>
                  <p className="mt-3 text-xs leading-relaxed text-muted-fg">
                    Save status as{" "}
                    <strong className="text-text">Shortlisted</strong> first,
                    then explicitly release this candidate to{" "}
                    <strong className="text-text">
                      {app.job?.organization?.name ?? "the hiring organization"}
                    </strong>
                    .
                  </p>
                  <Button
                    type="button"
                    size="lg"
                    variant="primary"
                    className="mt-3.5 w-full"
                    disabled={!canRelease}
                    onClick={() => setReleaseOpen(true)}
                  >
                    <PaperPlaneTilt size={15} weight="fill" aria-hidden="true" />
                    Release to {app.job?.organization?.name ?? "Organization"}
                  </Button>
                </>
              )}
            </section>
          </aside>
        </div>
      </div>

      {/* Collapsible Desktop Screening Queue Rail (xl+, visually left via xl:order-1) */}
      <aside
        aria-label="Screening queue navigator"
        className="hidden w-[264px] shrink-0 overflow-hidden rounded-xl border border-border bg-surface shadow-card xl:order-1 xl:flex xl:flex-col"
      >
        <div className="flex items-center justify-between border-b border-border px-3.5 py-3">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text">
            Queue ({queueItems.length})
          </span>
          <Link
            href="/admin/screening"
            className="text-[11px] font-semibold text-accent hover:underline"
          >
            Full index
          </Link>
        </div>
        <div className="max-h-[calc(100vh-11rem)] flex-1 overflow-y-auto">
          <QueueList currentId={appId} items={queueItems} />
        </div>
      </aside>

      {/* High-Stakes Release Confirmation AlertDialog (prevents outside-click dismissal) */}
      <ConfirmDialog
        open={releaseOpen}
        onOpenChange={setReleaseOpen}
        preventOutsideClose
        title="Release candidate to employer?"
        description={`This grants ${app.job?.organization?.name ?? "the hiring organization"} access to ${cand?.fullName ?? "this candidate"}’s profile, employer-visible screening summary, and resume download, and writes an APPLICATION_RELEASED audit log entry. Private internal notes remain hidden.`}
        confirmLabel="Confirm release"
        loading={releaseMutation.isPending}
        onConfirm={() => releaseMutation.mutate()}
      >
        <div className="space-y-3 text-xs">
          <div className="rounded-lg border border-accent-graphic/50 bg-surface p-3">
            <p className="font-mono-code text-[10px] font-semibold uppercase tracking-wide text-accent">
              Employer-Visible Summary Preview
            </p>
            {summary.trim() ? (
              <p className="mt-1.5 leading-relaxed text-text">{summary.trim()}</p>
            ) : (
              <p className="mt-1.5 flex items-center gap-1.5 font-medium text-warn">
                <WarningCircle size={15} weight="fill" aria-hidden="true" />
                Summary is currently empty. Save a summary before releasing if you
                want the employer to see screening highlights.
              </p>
            )}
          </div>
          <p className="flex items-center gap-1.5 text-muted-fg">
            <LockKey size={13} className="text-warn" aria-hidden="true" />
            Private internal notes ({app.notes?.length ?? 0}) will NOT be shared.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  );
}
