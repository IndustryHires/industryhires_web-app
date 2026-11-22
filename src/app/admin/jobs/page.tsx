"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge, jobStatusTone } from "@/components/ui/status-badge";
import { listAdminJobs, moderateJob } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import type { PublicJob } from "@/lib/api/types";

export default function AdminJobsPage() {
  const [items, setItems] = useState<PublicJob[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listAdminJobs("page=1&limit=100", controller.signal)
      .then((res) => {
        setItems(res.data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load jobs.");
      });
    return () => controller.abort();
  }, [reload]);

  const queue = useMemo(
    () => items.filter((j) => j.status === "PENDING_REVIEW"),
    [items],
  );

  async function decide(id: string, decision: "PUBLISHED" | "REJECTED") {
    setBusyId(id);
    setFlash(null);
    try {
      const updated = await moderateJob(
        id,
        decision,
        decision === "PUBLISHED" ? "Approved for board" : "Rejected in moderation",
      );
      setItems((prev) => prev.map((j) => (j.id === id ? { ...j, ...updated } : j)));
      setFlash(decision === "PUBLISHED" ? "Job published to the board." : "Job rejected.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Moderation failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Moderation"
        title="Jobs pending review"
        description="Publish only roles that are clear, safe, and tied to a real mandate."
      />
      {flash ? (
        <p className="mb-4 text-sm font-medium text-trust" role="status">
          {flash}
        </p>
      ) : null}
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" && queue.length === 0 ? (
        <EmptyPanel
          title="Queue clear"
          body="No jobs waiting on moderation. New submissions from employers will land here."
        />
      ) : null}
      {status === "ok" && queue.length > 0 ? (
        <ul className="grid gap-3">
          {queue.map((job) => (
            <li
              key={job.id}
              className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold">{job.title}</h2>
                  <p className="mt-1 text-sm font-medium">
                    {job.organization?.name ?? "Organisation"}
                  </p>
                  <p className="mt-1 text-sm text-mute">
                    {job.location?.name ?? "Location"} · {job.department?.name ?? "Department"}
                  </p>
                </div>
                <StatusBadge tone={jobStatusTone(job.status)}>
                  {job.status.replaceAll("_", " ")}
                </StatusBadge>
              </div>
              {job.description ? (
                <p className="mt-3 line-clamp-3 text-sm text-mute">{job.description}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  disabled={busyId === job.id}
                  onClick={() => decide(job.id, "PUBLISHED")}
                >
                  Publish
                </Button>
                <Button
                  variant="secondary"
                  disabled={busyId === job.id}
                  onClick={() => decide(job.id, "REJECTED")}
                >
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
