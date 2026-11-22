"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { listMyApplications } from "@/lib/api/applications";
import { getMyCandidateProfile } from "@/lib/api/candidates";
import { ApiError } from "@/lib/api/client";
import { listResumes } from "@/lib/api/resumes";

export default function CandidateHomePage() {
  const [name, setName] = useState("there");
  const [openApps, setOpenApps] = useState(0);
  const [readyResumes, setReadyResumes] = useState(0);
  const [city, setCity] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      getMyCandidateProfile(controller.signal),
      listMyApplications(controller.signal),
      listResumes(controller.signal),
    ])
      .then(([profile, apps, resumes]) => {
        setName(profile.fullName.split(" ")[0] || "there");
        setCity(profile.currentCity ?? null);
        setOpenApps(
          apps.data.filter((a) =>
            ["APPLIED", "UNDER_SCREENING", "SHORTLISTED", "INTERVIEW", "ON_HOLD"].includes(
              a.status,
            ),
          ).length,
        );
        setReadyResumes(resumes.filter((r) => r.status === "READY").length);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load candidate home.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [reload]);

  return (
    <>
      <PageHeader
        eyebrow="Candidate"
        title={`Welcome back, ${name}`}
        description="Keep your resume READY, then apply. Screening happens before employers see you."
        actions={
          <Button asChild>
            <Link href="/jobs">Browse open roles</Link>
          </Button>
        }
      />
      {error ? (
        <ErrorPanel body={error} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {loading ? <ListSkeleton rows={2} /> : null}
      {!loading && !error ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
              Active applications
            </p>
            <p className="mt-3 font-display text-4xl font-bold">{openApps}</p>
          </div>
          <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
              Current city
            </p>
            <p className="mt-3 text-lg font-semibold">{city ?? "Add your city"}</p>
          </div>
          <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
              READY resumes
            </p>
            <p className="mt-3 font-display text-4xl font-bold">{readyResumes}</p>
            <Link
              href="/candidate/resumes"
              className="mt-2 inline-block text-sm font-semibold text-signal underline-offset-4 hover:underline"
            >
              Manage resumes
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
