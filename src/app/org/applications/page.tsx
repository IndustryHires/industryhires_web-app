"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  StatusBadge,
  applicationStatusTone,
} from "@/components/ui/status-badge";
import {
  listOrgApplications,
  type ApplicationDto,
} from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";

export default function OrgApplicationsPage() {
  const [items, setItems] = useState<ApplicationDto[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listOrgApplications(controller.signal)
      .then((res) => {
        setItems(res.data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load released applications.");
      });
    return () => controller.abort();
  }, [reload]);

  return (
    <>
      <PageHeader
        eyebrow="Inbox"
        title="Released applications"
        description="Candidates appear here only after IndustryHires screens and releases them."
      />
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" && items.length === 0 ? (
        <EmptyPanel
          title="No released candidates yet"
          body="When admin releases an application for your roles, it will show up here with resume access."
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
                  <h2 className="font-display text-xl font-bold">
                    {app.candidate?.fullName ?? "Candidate"}
                  </h2>
                  <p className="mt-1 text-sm font-medium">{app.job?.title ?? "Role"}</p>
                  <p className="mt-1 text-sm text-mute">
                    {app.candidate?.totalExperienceYears != null
                      ? `${app.candidate.totalExperienceYears} yrs · `
                      : ""}
                    Resume: {app.resume?.fileName ?? "—"}
                  </p>
                </div>
                <StatusBadge tone={applicationStatusTone(app.status)}>
                  {app.status.replaceAll("_", " ")}
                </StatusBadge>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
