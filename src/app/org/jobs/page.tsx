"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge, jobStatusTone } from "@/components/ui/status-badge";
import { ApiError } from "@/lib/api/client";
import { listOrgJobs } from "@/lib/api/jobs";
import type { PublicJob } from "@/lib/api/types";

export default function OrgJobsPage() {
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listOrgJobs(controller.signal)
      .then((res) => {
        setJobs(res.data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load jobs.");
      });
    return () => controller.abort();
  }, [reload]);

  return (
    <>
      <PageHeader
        eyebrow="Jobs"
        title="Organisation roles"
        description="Draft locally, submit for IndustryHires review, then publish."
        actions={
          <Button asChild>
            <Link href="/org/jobs/new">New job</Link>
          </Button>
        }
      />
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" ? (
        <ul className="grid gap-3">
          {jobs.length === 0 ? (
            <li className="rounded-[4px] border-2 border-ink bg-paper-elevated p-6 text-mute">
              No roles yet. Create a draft to get started.
            </li>
          ) : (
            jobs.map((job) => (
              <li
                key={job.id}
                className="flex flex-col gap-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight">{job.title}</h2>
                  <p className="mt-1 text-sm text-mute">
                    {job.location?.name ?? "Location"} · {job.department?.name ?? "Department"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge tone={jobStatusTone(job.status)}>
                    {job.status.replaceAll("_", " ")}
                  </StatusBadge>
                  <Link
                    href={`/org/jobs/${job.id}`}
                    className="text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </>
  );
}
