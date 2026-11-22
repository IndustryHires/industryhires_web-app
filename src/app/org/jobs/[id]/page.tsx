"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ErrorPanel } from "@/components/ui/state-panel";
import { StatusBadge, jobStatusTone } from "@/components/ui/status-badge";
import { ApiError } from "@/lib/api/client";
import {
  closeOrgJob,
  listOrgJobs,
  pauseOrgJob,
  submitOrgJob,
} from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";

export default function OrgJobManagePage() {
  return (
    <Suspense fallback={<p className="text-mute">Loading job…</p>}>
      <OrgJobManageBody />
    </Suspense>
  );
}

function OrgJobManageBody() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<PublicJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    listOrgJobs(controller.signal)
      .then((res) => {
        const found = res.data.find((j) => j.id === params.id) ?? null;
        if (!found) setError("Job not found in your organisation.");
        setJob(found);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load job.");
      });
    return () => controller.abort();
  }, [params.id]);

  async function run(
    action: () => Promise<PublicJob>,
    successNote: string,
  ) {
    setPending(true);
    setError(null);
    try {
      const updated = await action();
      setJob(updated);
      setNote(successNote);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setPending(false);
    }
  }

  if (error && !job) {
    return (
      <ErrorPanel
        body={error}
        onRetry={() => {
          window.location.reload();
        }}
      />
    );
  }

  if (!job) {
    return <p className="text-mute">Loading job…</p>;
  }

  return (
    <>
      <PageHeader
        eyebrow="Manage job"
        title={job.title}
        description={`${job.location?.name ?? "Location"} · ${job.department?.name ?? "Department"}`}
        actions={
          <StatusBadge tone={jobStatusTone(job.status)}>
            {job.status.replaceAll("_", " ")}
          </StatusBadge>
        }
      />
      {note ? (
        <p className="mb-4 text-sm font-medium text-trust" role="status">
          {note}
        </p>
      ) : null}
      {error ? (
        <p className="mb-4 text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="max-w-xl space-y-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard-sm">
        <p className="whitespace-pre-wrap text-sm text-mute">
          {job.description ?? "No description."}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          {(job.status === "DRAFT" || job.status === "REJECTED") && (
            <Button
              disabled={pending}
              onClick={() =>
                run(
                  () => submitOrgJob(job.id),
                  "Submitted for IndustryHires moderation.",
                )
              }
            >
              Submit for review
            </Button>
          )}
          {job.status === "PUBLISHED" && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() =>
                run(() => pauseOrgJob(job.id), "Role paused — hidden from the public board.")
              }
            >
              Pause
            </Button>
          )}
          {job.status !== "CLOSED" && (
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => closeOrgJob(job.id), "Role closed.")}
            >
              Close role
            </Button>
          )}
          <Button variant="ghost" asChild>
            <Link href="/org/jobs">Back to jobs</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
