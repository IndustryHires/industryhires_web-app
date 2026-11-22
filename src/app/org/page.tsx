"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge, verificationTone } from "@/components/ui/status-badge";
import { listOrgApplications } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";
import { listOrgJobs } from "@/lib/api/jobs";
import { getMyOrganization, type MyOrganization } from "@/lib/api/organizations";

export default function OrgHomePage() {
  const [org, setOrg] = useState<MyOrganization | null>(null);
  const [jobCount, setJobCount] = useState(0);
  const [releasedCount, setReleasedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    Promise.all([
      getMyOrganization(controller.signal),
      listOrgJobs(controller.signal),
      listOrgApplications(controller.signal),
    ])
      .then(([me, jobs, apps]) => {
        setOrg(me);
        setJobCount(jobs.data.length);
        setReleasedCount(apps.data.length);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load organisation desk.");
      });
    return () => controller.abort();
  }, [reload]);

  return (
    <>
      <PageHeader
        eyebrow="Employer"
        title={org?.organization.name ?? "Organisation"}
        description="You only see candidates after IndustryHires releases them."
        actions={
          <Button asChild>
            <Link href="/org/jobs/new">Post a role</Link>
          </Button>
        }
      />
      {error ? (
        <ErrorPanel body={error} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {!org && !error ? <ListSkeleton rows={2} /> : null}
      {org ? (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <StatusBadge tone={verificationTone(org.organization.verificationStatus)}>
              {org.organization.verificationStatus}
            </StatusBadge>
            <span className="text-sm text-mute">
              {org.organization.type}
              {org.organization.industrialArea?.name
                ? ` · ${org.organization.industrialArea.name}`
                : ""}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
                Roles on file
              </p>
              <p className="mt-3 font-display text-4xl font-bold">{jobCount}</p>
            </div>
            <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
                Released candidates
              </p>
              <p className="mt-3 font-display text-4xl font-bold">{releasedCount}</p>
              <Link
                href="/org/applications"
                className="mt-2 inline-block text-sm font-semibold text-signal underline-offset-4 hover:underline"
              >
                Open inbox
              </Link>
            </div>
            <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
                Your role
              </p>
              <p className="mt-3 text-lg font-semibold">{org.membership.role}</p>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
