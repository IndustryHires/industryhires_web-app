"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  EnvelopeSimple,
  FilePdf,
  Phone,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import {
  getOrgApplication,
  scheduleInterview,
  setHiringOutcome,
  updateInterview,
  type InterviewDto,
} from "@/lib/api/applications";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { ApiError } from "@/lib/api/client";
import {
  formatBytes,
  formatDateTime,
  formatInrAmount,
  formatShortDate,
} from "@/lib/jobs-format";
import { employmentStatusLabel, jobSearchStatusLabel } from "@/lib/profile-options";

/** ISO timestamp → value for <input type="datetime-local"> (local time). */
function toDatetimeLocalValue(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO timestamp → value for <input type="date">. */
function toDateValue(iso?: string | null) {
  return iso ? iso.slice(0, 10) : "";
}

export default function OrgApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const appId = params.id;
  const queryClient = useQueryClient();

  const [interviewOpen, setInterviewOpen] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [mode, setMode] = useState<"IN_PERSON" | "PHONE" | "VIDEO">("IN_PERSON");
  const [location, setLocation] = useState("");
  const [interviewNotes, setInterviewNotes] = useState("");

  const [editingInterview, setEditingInterview] = useState<InterviewDto | null>(null);
  const [interviewStatus, setInterviewStatus] = useState<
    "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW"
  >("SCHEDULED");
  const [interviewFeedback, setInterviewFeedback] = useState("");
  const [editScheduledAt, setEditScheduledAt] = useState("");
  const [editMode, setEditMode] = useState<"IN_PERSON" | "PHONE" | "VIDEO">(
    "IN_PERSON",
  );
  const [editLocation, setEditLocation] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const [outcomeStatus, setOutcomeStatus] = useState<
    "SELECTED" | "REJECTED" | "JOINED" | "OFFER_DECLINED"
  >("SELECTED");
  const [offerDate, setOfferDate] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [outcomeNotes, setOutcomeNotes] = useState("");

  const appQuery = useQuery({
    queryKey: ["org", "application", appId],
    queryFn: ({ signal }) => getOrgApplication(appId, signal),
    enabled: Boolean(appId),
  });

  // Prefill the outcome form once from the existing outcome.
  const [outcomePrefilledFor, setOutcomePrefilledFor] = useState<string | null>(null);
  const existingOutcome = appQuery.data?.outcome;
  if (existingOutcome && outcomePrefilledFor !== existingOutcome.id) {
    setOutcomePrefilledFor(existingOutcome.id);
    setOutcomeStatus(
      existingOutcome.status as "SELECTED" | "REJECTED" | "JOINED" | "OFFER_DECLINED",
    );
    setOfferDate(toDateValue(existingOutcome.offerDate));
    setJoiningDate(toDateValue(existingOutcome.joiningDate));
    setOutcomeNotes(existingOutcome.notes ?? "");
  }

  const interviewMutation = useMutation({
    mutationFn: () => {
      if (!scheduledAt) {
        throw new Error("Choose an interview date and time.");
      }
      return scheduleInterview(appId, {
        scheduledAt: new Date(scheduledAt).toISOString(),
        mode,
        location: location.trim() || undefined,
        notes: interviewNotes.trim() || undefined,
      });
    },
    onSuccess: () => {
      setInterviewOpen(false);
      setScheduledAt("");
      setLocation("");
      setInterviewNotes("");
      queryClient.invalidateQueries({ queryKey: ["org", "application", appId] });
      queryClient.invalidateQueries({ queryKey: ["org", "applications"] });
      toast.success("Interview scheduled and candidate notified.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Could not schedule interview.",
      );
    },
  });

  const interviewUpdateMutation = useMutation({
    mutationFn: () => {
      if (!editingInterview) throw new Error("No interview selected.");
      if (!editScheduledAt) {
        throw new Error("Choose an interview date and time.");
      }
      return updateInterview(appId, editingInterview.id, {
        status: interviewStatus,
        scheduledAt: new Date(editScheduledAt).toISOString(),
        mode: editMode,
        location: editLocation.trim() || null,
        notes: editNotes.trim() || null,
        feedback: interviewFeedback.trim() || null,
      });
    },
    onSuccess: () => {
      setEditingInterview(null);
      queryClient.invalidateQueries({ queryKey: ["org", "application", appId] });
      queryClient.invalidateQueries({ queryKey: ["org", "applications"] });
      toast.success("Interview updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Could not update interview.",
      );
    },
  });

  function openInterviewEditor(iv: InterviewDto) {
    setEditingInterview(iv);
    setInterviewStatus(
      (iv.status as "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW") ?? "SCHEDULED",
    );
    setInterviewFeedback(iv.feedback ?? "");
    setEditScheduledAt(toDatetimeLocalValue(iv.scheduledAt));
    setEditMode(
      iv.mode === "PHONE" || iv.mode === "VIDEO" ? iv.mode : "IN_PERSON",
    );
    setEditLocation(iv.location ?? "");
    setEditNotes(iv.notes ?? "");
  }

  const outcomeMutation = useMutation({
    mutationFn: () =>
      setHiringOutcome(appId, {
        status: outcomeStatus,
        offerDate: offerDate ? new Date(offerDate).toISOString() : null,
        joiningDate: joiningDate ? new Date(joiningDate).toISOString() : null,
        notes: outcomeNotes.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "application", appId] });
      queryClient.invalidateQueries({ queryKey: ["org", "applications"] });
      toast.success("Hiring outcome updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not save hiring outcome.",
      );
    },
  });

  if (appQuery.isLoading) return <ListSkeleton rows={3} />;
  if (appQuery.isError || !appQuery.data) {
    return (
      <ErrorPanel
        title="Released candidate unavailable"
        message="This application is either not released to your organization or could not be loaded."
        onRetry={() => appQuery.refetch()}
      />
    );
  }

  const app = appQuery.data;
  const cand = app.candidate;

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
        err instanceof ApiError ? err.message : "Unable to download resume.",
      );
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href="/org/applications"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Released Candidates
      </Link>

      {/* Candidate Header */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-text">
                {cand?.fullName ?? "Released Candidate"}
              </h1>
              <StatusBadge status={app.outcome?.status ?? app.status} />
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              {cand?.designation ?? "Industrial Professional"}
              {cand?.currentCompany ? ` at ${cand.currentCompany}` : ""}
              {app.job?.title ? ` · Applied for ${app.job.title}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
              {cand?.user?.email && (
                <a
                  href={`mailto:${cand.user.email}`}
                  className="inline-flex items-center gap-1.5 text-accent hover:underline"
                >
                  <EnvelopeSimple size={14} aria-hidden="true" />
                  {cand.user.email}
                </a>
              )}
              {cand?.user?.phone && (
                <a
                  href={`tel:${cand.user.phone}`}
                  className="inline-flex items-center gap-1.5 hover:text-text"
                >
                  <Phone size={14} aria-hidden="true" />
                  {cand.user.phone}
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {app.resume?.resumeId && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleDownloadResume}
              >
                <DownloadSimple size={15} aria-hidden="true" />
                Download Resume
              </Button>
            )}

            <Dialog open={interviewOpen} onOpenChange={setInterviewOpen}>
              <DialogTrigger asChild>
                <Button type="button" size="sm">
                  <CalendarBlank size={15} aria-hidden="true" />
                  Schedule Interview
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader
                  title="Schedule interview"
                  description={`Set date, mode, and venue for ${cand?.fullName ?? "candidate"}. They will be notified immediately.`}
                />
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    interviewMutation.mutate();
                  }}
                  className="mt-4 space-y-4"
                >
                  <Field label="Date & time" htmlFor="iv-datetime" required>
                    <TextInput
                      id="iv-datetime"
                      type="datetime-local"
                      required
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                    />
                  </Field>
                  <Field label="Interview mode" htmlFor="iv-mode" required>
                    <Select
                      id="iv-mode"
                      value={mode}
                      onChange={(e) =>
                        setMode(e.target.value as "IN_PERSON" | "PHONE" | "VIDEO")
                      }
                    >
                      <option value="IN_PERSON">In-person at plant/office</option>
                      <option value="PHONE">Phone call</option>
                      <option value="VIDEO">Video interview</option>
                    </Select>
                  </Field>
                  <Field
                    label="Location or meeting link"
                    htmlFor="iv-location"
                  >
                    <TextInput
                      id="iv-location"
                      placeholder="e.g., Plot 412, Ankleshwar GIDC Gate 2 / Google Meet link"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </Field>
                  <Field label="Notes for candidate" htmlFor="iv-notes">
                    <TextArea
                      id="iv-notes"
                      rows={3}
                      placeholder="Bring safety shoes / original academic certificates…"
                      value={interviewNotes}
                      onChange={(e) => setInterviewNotes(e.target.value)}
                    />
                  </Field>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setInterviewOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" loading={interviewMutation.isPending}>
                      Confirm schedule
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.85fr]">
        {/* Left: Profile, Screening Highlights, Interviews, Timeline */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              Candidate Profile &amp; Screening Summary
            </h2>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">Total / Industrial Exp</dt>
                <dd className="mt-0.5 font-semibold text-text tabular-nums">
                  {cand?.totalExperienceYears ?? "—"} yrs /{" "}
                  {cand?.industrialExperienceYears ?? "—"} yrs
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">Notice Period</dt>
                <dd className="mt-0.5 font-semibold text-text tabular-nums">
                  {app.screening?.noticePeriodDays ?? cand?.noticePeriodDays ?? "—"} days
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">Salary Expectation</dt>
                <dd className="mt-0.5 font-semibold text-text tabular-nums">
                  {app.screening?.salaryExpectation
                    ? formatInrAmount(app.screening.salaryExpectation)
                    : cand?.expectedSalaryMin
                      ? formatInrAmount(cand.expectedSalaryMin)
                      : "—"}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">City</dt>
                <dd className="mt-0.5 font-semibold text-text">
                  {cand?.currentCity ?? "—"}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">Department</dt>
                <dd className="mt-0.5 font-semibold text-text">
                  {cand?.department?.name ?? "—"}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-canvas p-3">
                <dt className="text-muted-fg">Qualification</dt>
                <dd className="mt-0.5 font-semibold text-text">
                  {cand?.qualification?.name ?? "—"}
                </dd>
              </div>
              {cand?.specialization && (
                <div className="rounded-lg border border-border bg-canvas p-3">
                  <dt className="text-muted-fg">Specialization</dt>
                  <dd className="mt-0.5 font-semibold text-text">
                    {cand.specialization}
                  </dd>
                </div>
              )}
              {cand?.currentSalary != null && (
                <div className="rounded-lg border border-border bg-canvas p-3">
                  <dt className="text-muted-fg">Current Salary</dt>
                  <dd className="mt-0.5 font-semibold text-text tabular-nums">
                    {formatInrAmount(cand.currentSalary)}
                  </dd>
                </div>
              )}
              {cand?.currentEmploymentStatus && (
                <div className="rounded-lg border border-border bg-canvas p-3">
                  <dt className="text-muted-fg">Employment Status</dt>
                  <dd className="mt-0.5 font-semibold text-text">
                    {employmentStatusLabel(cand.currentEmploymentStatus)}
                  </dd>
                </div>
              )}
              {cand?.jobSearchStatus && (
                <div className="rounded-lg border border-border bg-canvas p-3">
                  <dt className="text-muted-fg">Job Search Status</dt>
                  <dd className="mt-0.5 font-semibold text-text">
                    {jobSearchStatusLabel(cand.jobSearchStatus)}
                  </dd>
                </div>
              )}
            </dl>

            {app.screening?.summary && (
              <div className="mt-4 rounded-lg border border-accent/25 bg-accent-soft/40 p-4 text-xs text-text-secondary">
                <p className="font-semibold text-accent">
                  IndustryHires Screening Summary
                </p>
                <p className="mt-1 leading-relaxed">{app.screening.summary}</p>
              </div>
            )}

            {cand?.skills && cand.skills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {cand.skills.map(
                  (s, i) =>
                    s.skill && (
                      <span
                        key={s.skill.id ?? i}
                        className="rounded-full border border-border bg-subtle px-2.5 py-0.5 text-xs text-text"
                      >
                        {s.skill.name}
                      </span>
                    ),
                )}
              </div>
            )}
          </section>

          {/* Resume Card */}
          {app.resume && (
            <section className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
              <div className="flex min-w-0 items-center gap-3">
                <FilePdf size={22} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text">
                    {app.resume.fileName ?? "Candidate Resume"}
                  </p>
                  <p className="text-xs text-muted-fg tabular-nums">
                    {formatBytes(app.resume.sizeBytes)} · Authorized presigned download (logged)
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
                  Open PDF/DOC
                </Button>
              )}
            </section>
          )}

          {/* Interviews List */}
          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              Scheduled Interviews ({app.interviews?.length ?? 0})
            </h2>
            <div className="mt-4">
              {app.interviews && app.interviews.length > 0 ? (
                <ul className="space-y-3">
                  {app.interviews.map((iv) => (
                    <li
                      key={iv.id}
                      className="rounded-lg border border-border bg-canvas p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          data-visual-mask
                          className="text-sm font-semibold text-text tabular-nums"
                        >
                          {formatDateTime(iv.scheduledAt)}
                        </span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={iv.status ?? "SCHEDULED"} />
                          <span className="rounded-full border border-accent/25 bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                            {iv.mode.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                      {iv.location && (
                        <p className="mt-1.5 text-xs text-text-secondary">
                          Location: {iv.location}
                        </p>
                      )}
                      {iv.notes && (
                        <p className="mt-1 text-xs text-muted-fg">{iv.notes}</p>
                      )}
                      {iv.feedback && (
                        <p className="mt-1.5 text-xs text-text-secondary">
                          <span className="font-semibold text-text">Feedback:</span>{" "}
                          {iv.feedback}
                        </p>
                      )}
                      <div className="mt-3">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => openInterviewEditor(iv)}
                        >
                          Edit interview
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-fg">
                  No interviews scheduled yet. Use the Schedule Interview button above.
                </p>
              )}
            </div>
          </section>

          {/* History Timeline */}
          <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-text">
              Application History
            </h2>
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
                <p className="text-xs text-muted-fg">No history entries yet.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right: Sticky Hiring Outcome Form */}
        <aside className="h-fit space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card lg:sticky lg:top-20">
          <div>
            <h2 className="font-display text-base font-bold text-text">
              Record Hiring Outcome
            </h2>
            <p className="mt-1 text-xs text-muted-fg">
              Update selection, joining, or rejection status to keep the candidate and IndustryHires informed.
            </p>
          </div>

          {app.outcome && (
            <div className="rounded-lg border border-trust/30 bg-trust-soft/50 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-trust">
                <CheckCircle size={15} weight="fill" aria-hidden="true" />
                Current outcome: {app.outcome.status.replace("_", " ")}
              </div>
              {app.outcome.offerDate && (
                <p className="mt-1 text-text-secondary">
                  Offer: {formatShortDate(app.outcome.offerDate)}
                </p>
              )}
              {app.outcome.joiningDate && (
                <p className="text-text-secondary">
                  Joining: {formatShortDate(app.outcome.joiningDate)}
                </p>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              outcomeMutation.mutate();
            }}
            className="space-y-4"
          >
            <Field label="Outcome status" htmlFor="outcome-status" required>
              <Select
                id="outcome-status"
                value={outcomeStatus}
                onChange={(e) =>
                  setOutcomeStatus(
                    e.target.value as
                      | "SELECTED"
                      | "REJECTED"
                      | "JOINED"
                      | "OFFER_DECLINED",
                  )
                }
              >
                <option value="SELECTED">Selected / Offered</option>
                <option value="JOINED">Joined</option>
                <option value="REJECTED">Rejected</option>
                <option value="OFFER_DECLINED">Offer declined</option>
              </Select>
            </Field>

            <Field label="Offer date" htmlFor="outcome-offer">
              <TextInput
                id="outcome-offer"
                type="date"
                value={offerDate}
                onChange={(e) => setOfferDate(e.target.value)}
              />
            </Field>

            <Field label="Expected / actual joining date" htmlFor="outcome-joining">
              <TextInput
                id="outcome-joining"
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
              />
            </Field>

            <Field label="Outcome notes" htmlFor="outcome-notes">
              <TextArea
                id="outcome-notes"
                rows={3}
                placeholder="Optional feedback or offer summary…"
                value={outcomeNotes}
                onChange={(e) => setOutcomeNotes(e.target.value)}
              />
            </Field>

            <Button
              type="submit"
              loading={outcomeMutation.isPending}
              className="w-full"
            >
              Save hiring outcome
            </Button>
          </form>
        </aside>
      </div>

      <Dialog
        open={Boolean(editingInterview)}
        onOpenChange={(open) => !open && setEditingInterview(null)}
      >
        <DialogContent>
          <DialogHeader
            title="Update interview"
            description="Reschedule, change the venue, or record the status and feedback."
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              interviewUpdateMutation.mutate();
            }}
            className="mt-4 space-y-4"
          >
            <Field label="Date & time" htmlFor="iv-edit-datetime" required>
              <TextInput
                id="iv-edit-datetime"
                type="datetime-local"
                required
                value={editScheduledAt}
                onChange={(e) => setEditScheduledAt(e.target.value)}
              />
            </Field>
            <Field label="Interview mode" htmlFor="iv-edit-mode" required>
              <Select
                id="iv-edit-mode"
                value={editMode}
                onChange={(e) =>
                  setEditMode(e.target.value as "IN_PERSON" | "PHONE" | "VIDEO")
                }
              >
                <option value="IN_PERSON">In-person at plant/office</option>
                <option value="PHONE">Phone call</option>
                <option value="VIDEO">Video interview</option>
              </Select>
            </Field>
            <Field label="Location or meeting link" htmlFor="iv-edit-location">
              <TextInput
                id="iv-edit-location"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
              />
            </Field>
            <Field label="Notes for candidate" htmlFor="iv-edit-notes">
              <TextArea
                id="iv-edit-notes"
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              />
            </Field>
            <Field label="Interview status" htmlFor="iv-status" required>
              <Select
                id="iv-status"
                value={interviewStatus}
                onChange={(e) =>
                  setInterviewStatus(
                    e.target.value as "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW",
                  )
                }
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="NO_SHOW">Candidate no-show</option>
              </Select>
            </Field>
            <Field label="Interview feedback" htmlFor="iv-feedback">
              <TextArea
                id="iv-feedback"
                rows={4}
                maxLength={5000}
                placeholder="Technical fit, communication, concerns…"
                value={interviewFeedback}
                onChange={(e) => setInterviewFeedback(e.target.value)}
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingInterview(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={interviewUpdateMutation.isPending}>
                Save interview
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
