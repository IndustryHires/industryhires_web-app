"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { JobRecord } from "@/components/jobs/job-facts";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Notice, PageHeader, Panel } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { closeOrgJob, getOrgJob, pauseOrgJob, resumeOrgJob, submitOrgJob } from "@/lib/api/jobs";
import { listOrgApplications } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";
import { yearsLabel } from "@/lib/labels";

const STATUS_HELP: Record<string, string> = {
  DRAFT: "Only your team can see this. Send it for review when it is ready.",
  PENDING_REVIEW: "Our team is reviewing this job. We will tell you when it goes live.",
  PUBLISHED: "Job seekers can see this and apply.",
  PAUSED: "Job seekers cannot see this. You can edit it or make it live again.",
  REJECTED: "Change the job, then send it for review again.",
  EXPIRED: "The closing date has passed, so nobody can apply.",
  CLOSED: "This job has ended.",
};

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
      toast.success("Job sent for review.");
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
      toast.success("Job is live again.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not make the job live.");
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
      toast.error(err instanceof ApiError ? err.message : "That did not work. Please try again.");
    },
  });

  if (jobQuery.isLoading) return <ListSkeleton rows={3} />;
  if (jobQuery.isError || !jobQuery.data) {
    return (
      <ErrorPanel
        title="Could not load this job"
        message="It may have been removed, or your connection dropped."
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  const job = jobQuery.data;
  const apps = appsQuery.data?.data ?? [];
  const appsTotal = appsQuery.data?.meta?.total ?? apps.length;
  const canEdit = ["DRAFT", "REJECTED", "PAUSED"].includes(job.status);
  const canSubmit = ["DRAFT", "REJECTED"].includes(job.status);

  return (
    <div className="space-y-3">
      <BackLink href="/org/jobs">All jobs</BackLink>
      <PageHeader
        title={job.title}
        description={STATUS_HELP[job.status]}
        badge={<StatusBadge status={job.status} />}
        actions={
          <>
            {canSubmit && (
              <Button
                type="button"
                loading={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
              >
                Submit for review
              </Button>
            )}
            {job.status === "PAUSED" && (
              <Button
                type="button"
                loading={resumeMutation.isPending}
                onClick={() => resumeMutation.mutate()}
              >
                Make it live again
              </Button>
            )}
            {canEdit && (
              <Button asChild variant="secondary">
                <Link href={`/org/jobs/${job.id}/edit`}>Edit</Link>
              </Button>
            )}
            {job.status === "PUBLISHED" && (
              <>
                <Button asChild variant="secondary">
                  <Link href={`/jobs/${job.id}`}>See the public page</Link>
                </Button>
                <Button type="button" variant="secondary" onClick={() => setConfirmAction("pause")}>
                  Pause
                </Button>
              </>
            )}
            {!["CLOSED", "EXPIRED"].includes(job.status) && (
              <Button type="button" variant="ghost" onClick={() => setConfirmAction("close")}>
                Close job
              </Button>
            )}
          </>
        }
      />

      {job.moderationNotes && (
        <Notice
          tone={job.status === "REJECTED" ? "danger" : "neutral"}
          title={job.status === "REJECTED" ? "Why we did not approve it" : "Note from our team"}
        >
          <p className="whitespace-pre-line">{job.moderationNotes}</p>
        </Notice>
      )}

      <Panel
        title={appsTotal > 0 ? `Candidates (${appsTotal})` : "Candidates"}
        description="People we have screened and shared with you for this job."
        actions={
          appsTotal > apps.length ? (
            <Link href={`/org/applications?jobId=${job.id}`} className="link">
              See all
            </Link>
          ) : undefined
        }
      >
        {appsQuery.isLoading ? (
          <ListSkeleton rows={2} />
        ) : appsQuery.isError ? (
          <ErrorPanel
            title="Could not load candidates"
            message="Check your connection and try again."
            onRetry={() => appsQuery.refetch()}
          />
        ) : apps.length === 0 ? (
          <p className="text-text-secondary">Nobody yet for this job.</p>
        ) : (
          <ul className="-my-2 divide-y divide-border">
            {apps.map((app) => (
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
                    {[app.candidate?.designation, yearsLabel(app.candidate?.totalExperienceYears)]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                <StatusBadge status={app.outcome?.status ?? app.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <JobRecord job={job} />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction === "pause" ? "Pause this job?" : "Close this job?"}
        description={
          confirmAction === "pause"
            ? "Job seekers will not see it and nobody new can apply. You can make it live again at any time before the closing date."
            : "This ends every application that is still open, and we email those candidates to tell them. You cannot open the job again yourself."
        }
        confirmLabel={confirmAction === "pause" ? "Pause role" : "Close job"}
        destructive={confirmAction === "close"}
        loading={lifecycleMutation.isPending}
        onConfirm={() => {
          if (confirmAction) lifecycleMutation.mutate(confirmAction);
        }}
      />
    </div>
  );
}
