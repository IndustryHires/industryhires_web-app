"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getAdminDashboard, type AdminDashboard } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    getAdminDashboard(controller.signal)
      .then(setData)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load dashboard.");
      });
    return () => controller.abort();
  }, [reload]);

  const cards = data
    ? [
        {
          label: "Org verifications",
          value: data.pendingOrgs,
          href: "/admin/organizations",
        },
        {
          label: "Jobs in review",
          value: data.pendingJobs,
          href: "/admin/jobs",
        },
        {
          label: "Applications",
          value: data.applications,
          href: "/admin/screening",
        },
        {
          label: "Published jobs",
          value: data.publishedJobs,
          href: "/admin/jobs",
        },
      ]
    : [];

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Operations desk"
        description="Verify organisations, moderate jobs, screen applications, then release to employers."
      />
      {error ? (
        <ErrorPanel body={error} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {!data && !error ? <ListSkeleton rows={2} /> : null}
      {data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm transition-[box-shadow] hover:shadow-hard"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
                {card.label}
              </p>
              <p className="mt-3 font-display text-4xl font-bold">{card.value}</p>
            </Link>
          ))}
        </div>
      ) : null}
    </>
  );
}
