"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  StatusBadge,
  applicationStatusTone,
} from "@/components/ui/status-badge";
import {
  listMyApplications,
  type ApplicationDto,
} from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";

export default function CandidateApplicationsPage() {
  const [items, setItems] = useState<ApplicationDto[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listMyApplications(controller.signal)
      .then((res) => {
        setItems(res.data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load applications.");
      });
    return () => controller.abort();
  }, [reload]);

  return (
    <>
      <PageHeader
        eyebrow="Applications"
        title="My applications"
        description="Status updates as screening and employer steps move — employers never see unreleased items."
      />
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" && items.length === 0 ? (
        <EmptyPanel
          title="No applications yet"
          body="Browse the board and apply with a READY resume."
          action={
            <Button asChild>
              <Link href="/jobs">Browse open roles</Link>
            </Button>
          }
        />
      ) : null}
      {status === "ok" && items.length > 0 ? (
        <ul className="grid gap-3">
          {items.map((app) => (
            <li
              key={app.id}
              className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight">
                    {app.job?.title ?? "Role"}
                  </h2>
                  <p className="mt-1 text-sm font-medium">
                    {app.job?.organization?.name ?? "Organisation"}
                  </p>
                  {app.createdAt ? (
                    <p className="mt-1 text-sm text-mute">
                      Submitted {new Date(app.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  ) : null}
                </div>
                <StatusBadge tone={applicationStatusTone(app.status)}>
                  {app.status.replaceAll("_", " ")}
                </StatusBadge>
              </div>
              {app.screening?.summary ? (
                <p className="mt-3 text-sm text-mute">Note: {app.screening.summary}</p>
              ) : null}
              {app.job?.id ? (
                <Link
                  href={`/jobs/${app.job.id}`}
                  className="mt-3 inline-block text-sm font-semibold underline-offset-4 hover:underline"
                >
                  View role
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
