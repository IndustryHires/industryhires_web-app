"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, PencilSimple, WarningCircle } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  closeOrgJob,
  getOrgJob,
  pauseOrgJob,
  resumeOrgJob,
  submitOrgJob,
} from "@/lib/api/jobs";
import { listOrgApplications } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";
import {
  employmentTypeLabel,
  formatShortDate,
  jobExperienceLabel,
  jobLocationLabel,
  jobSalaryLabel,
} from "@/lib/jobs-format";

export default function OrgJobDetailPage() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const queryClient = useQueryClient();
  const [confirmAction, setConfirmAction] = useState<"pause" | "close" | null>(null);

  const jobQuery = useQuery({
    queryKey: ["org", "job", jobId],
    queryFn: ({ signal }) => getOrgJob(jobId, signal),
    enabled: Boolean(jobId),
  });

  const appsQuery = useQuery({
    queryKey: ["org", "applications", jobId],
    queryFn: ({ signal }) =>
      listOrgApplications(`page=1&limit=50&jobId=${encodeURIComponent(jobId)}`, signal),
    enabled: Boolean(jobId),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitOrgJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      toast.success("Job submitted for admin moderation.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not submit job.");
    },
  });

  const resumeMutation = useMutation({
    mutationFn: () => resumeOrgJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      toast.success("Job republished to the public job board.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not republish job.");
    },
  });

  const lifecycleMutation = useMutation({
    mutationFn: (action: "pause" | "close") =>
      action === "pause" ? pauseOrgJob(jobId) : closeOrgJob(jobId),
    onSuccess: (_, action) => {
      setConfirmAction(null);
      queryClient.invalidateQueries({ queryKey: ["org", "job", jobId] });
      queryClient.invalidateQueries({ queryKey: ["org", "jobs"] });
      toast.success(action === "pause" ? "Job paused." : "Job closed.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Action failed.");
    },
  });

  if (jobQuery.isLoading) return <ListSkeleton rows={3} />;
  if (jobQuery.isError || !jobQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load this role."
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  const job = jobQuery.data;
  const apps = appsQuery.data?.data ?? [];
  const canEdit = ["DRAFT", "REJECTED", "PAUSED"].includes(job.status);
  const canSubmit = ["DRAFT", "REJECTED"].includes(job.status);
  const salary = jobSalaryLabel(job);

  return (
    <div className="space-y-6">
      <Link
        href="/org/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Jobs
      </Link>

      {/* Header & Lifecycle Controls */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-text">{job.title}</h1>
              <StatusBadge status={job.status} />
            </div>
            <p className="mt-1.5 text-xs text-muted-fg">
              {jobLocationLabel(job)} · {jobExperienceLabel(job)} ·{" "}
              {employmentTypeLabel(job.employmentType)}
              {salary ? ` · ${salary}` : ""}
              {job.closingDate ? ` · Closes ${formatShortDate(job.closingDate)}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/org/jobs/${job.id}/edit`}>
                  <PencilSimple size={14} aria-hidden="true" />
                  Edit role
                </Link>
              </Button>
            )}
            {canSubmit && (
              <Button
                type="button"
                size="sm"
                loading={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
              >
                Submit for review
              </Button>
            )}
            {job.status === "PUBLISHED" && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setConfirmAction("pause")}
              >
                Pause role
              </Button>
            )}
            {job.status === "PAUSED" && (
              <Button
                type="button"
                size="sm"
                loading={resumeMutation.isPending}
                onClick={() => resumeMutation.mutate()}
              >
                Resume / Republish
              </Button>
            )}
            {!["CLOSED", "EXPIRED"].includes(job.status) && (
              <Button
                type="button"
                size="sm"
                variant="danger"
                onClick={() => setConfirmAction("close")}
              >
                Close role
              </Button>
            )}
          </div>
        </div>

        {/* Rejection Feedback */}
        {job.status === "REJECTED" && job.moderationNotes && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft/70 p-4 text-xs text-text"
          >
            <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="font-semibold text-danger">Moderation feedback</p>
              <p className="mt-1 text-text-secondary">{job.moderationNotes}</p>
            </div>
          </div>
        )}

        <div className="mt-5 border-t border-border pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
            Description
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
            {job.description}
          </p>
        </div>

        {job.genderRequirement && (
          <p className="mt-4 text-xs text-text-secondary">
            <strong className="text-text">Gender requirement:</strong> {job.genderRequirement}
            {job.genderRequirementNote ? ` — ${job.genderRequirementNote}` : ""}
          </p>
        )}

        {job.status === "PAUSED" && (
          <p className="mt-5 rounded-xl border border-border bg-subtle px-4 py-3 text-xs text-text-secondary">
            This role is paused and hidden from the public job board. Use{" "}
            <strong className="text-text">Resume / Republish</strong> to make it live again.
          </p>
        )}

        {(job.hrContactName ||
          job.hrContactPhone ||
          job.hrContactEmail ||
          job.agencyContactPerson) && (
          <div className="mt-4 rounded-lg border border-border bg-canvas p-3.5 text-xs text-text-secondary">
            <p className="font-semibold text-text">
              Private contacts{" "}
              <span className="font-normal text-muted-fg">
                (visible to your team only, not shown publicly)
              </span>
            </p>
            <dl className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {job.hrContactName && (
                <div>
                  <dt className="text-muted-fg">HR contact</dt>
                  <dd className="font-medium text-text">{job.hrContactName}</dd>
                </div>
              )}
              {job.hrContactPhone && (
                <div>
                  <dt className="text-muted-fg">HR phone</dt>
                  <dd className="font-medium text-text">{job.hrContactPhone}</dd>
                </div>
              )}
              {job.hrContactEmail && (
                <div>
                  <dt className="text-muted-fg">HR email</dt>
                  <dd className="font-medium text-text">{job.hrContactEmail}</dd>
                </div>
              )}
              {job.agencyContactPerson && (
                <div>
                  <dt className="text-muted-fg">Agency contact person</dt>
                  <dd className="font-medium text-text">{job.agencyContactPerson}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {job.agencyMandateConfirmed && (
          <div className="mt-4 rounded-lg border border-accent/25 bg-accent-soft/40 p-3.5 text-xs text-text-secondary">
            <strong className="text-text">Agency Mandate Confirmed</strong>
            {job.clientCompanyName && (
              <span>
                {" "}
                · Client: {job.clientCompanyName} (
                {job.clientNamePublic ? "Public" : "Confidential"})
              </span>
            )}
            {job.agencyMandateNotes && <span> · {job.agencyMandateNotes}</span>}
          </div>
        )}
      </section>

      {/* Released Candidates for this Job */}
      <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Released Candidates ({apps.length})
        </h2>
        <p className="mt-1 text-xs text-muted-fg">
          Only candidates screened and explicitly released by IndustryHires appear here.
        </p>

        <div className="mt-4">
          {appsQuery.isLoading ? (
            <ListSkeleton rows={2} />
          ) : apps.length === 0 ? (
            <EmptyPanel
              title="No candidates released for this role yet"
              body="Once candidates apply and pass IndustryHires screening, shortlisted profiles will appear here."
            />
          ) : (
            <ul className="divide-y divide-border">
              {apps.map((app) => (
                <li
                  key={app.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <Link
                      href={`/org/applications/${app.id}`}
                      className="text-sm font-semibold text-text hover:text-accent"
                    >
                      {app.candidate?.fullName ?? "Candidate"}
                    </Link>
                    <p className="text-xs text-muted-fg">
                      {app.candidate?.designation ?? "Industrial candidate"}
                      {app.candidate?.totalExperienceYears != null
                        ? ` · ${app.candidate.totalExperienceYears} yrs exp`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge status={app.outcome?.status ?? app.status} />
                    <Button asChild size="sm" variant="secondary">
                      <Link href={`/org/applications/${app.id}`}>Review</Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction === "pause" ? "Pause this role?" : "Close this role?"}
        description={
          confirmAction === "pause"
            ? "Pausing hides this opening from the public job board and stops new applications. You can edit it and use Resume / Republish to put it back live without a new moderation review."
            : "Closing permanently stops new applications for this role. Existing released candidates remain accessible."
        }
        confirmLabel={confirmAction === "pause" ? "Pause role" : "Close role"}
        destructive={confirmAction === "close"}
        loading={lifecycleMutation.isPending}
        onConfirm={() => {
          if (confirmAction) lifecycleMutation.mutate(confirmAction);
        }}
      />
    </div>
  );
}
