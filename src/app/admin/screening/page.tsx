"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  StatusBadge,
  applicationStatusTone,
} from "@/components/ui/status-badge";
import { listAdminApplications } from "@/lib/api/admin";
import type { ApplicationDto } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";

export default function AdminScreeningPage() {
  const [items, setItems] = useState<ApplicationDto[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listAdminApplications("page=1&limit=100", controller.signal)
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

  const queue = useMemo(
    () =>
      items.filter((a) =>
        ["APPLIED", "UNDER_SCREENING", "SHORTLISTED", "ON_HOLD"].includes(a.status),
      ),
    [items],
  );

  return (
    <>
      <PageHeader
        eyebrow="Screening"
        title="Application queue"
        description="Review, note, then release to the organisation — or reject with a clear reason."
      />
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" && queue.length === 0 ? (
        <EmptyPanel
          title="Nothing to screen"
          body="New candidate applications appear here before any employer can see them."
        />
      ) : null}
      {status === "ok" && queue.length > 0 ? (
        <ul className="grid gap-3">
          {queue.map((app) => (
            <li
              key={app.id}
              className="flex flex-col gap-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold">
                    {app.candidate?.fullName ?? "Candidate"}
                  </h2>
                  <StatusBadge tone={applicationStatusTone(app.status)}>
                    {app.status.replaceAll("_", " ")}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-sm font-medium">{app.job?.title ?? "Role"}</p>
                <p className="mt-1 text-sm text-mute">
                  {app.job?.organization?.name ?? "Organisation"}
                  {app.candidate?.totalExperienceYears != null
                    ? ` · ${app.candidate.totalExperienceYears} yrs`
                    : ""}
                </p>
              </div>
              <Link
                href={`/admin/screening/${app.id}`}
                className="inline-flex min-h-12 items-center justify-center rounded-[4px] border-2 border-ink bg-signal px-5 text-sm font-semibold shadow-hard-sm"
              >
                Screen
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
