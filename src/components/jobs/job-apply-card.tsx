"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle, ShieldCheck } from "@phosphor-icons/react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { listMyApplications } from "@/lib/api/applications";

export function JobApplyCard({
  jobId,
  jobTitle,
  closingDate,
}: {
  jobId: string;
  jobTitle: string;
  closingDate?: string | null;
}) {
  const { user, ready, homePath } = useAuth();
  const [existingAppId, setExistingAppId] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || user?.role !== "CANDIDATE") return;
    const ctrl = new AbortController();
    listMyApplications("page=1&limit=50", ctrl.signal)
      .then((res) => {
        const match = res.data.find((a) => a.job?.id === jobId);
        if (match) setExistingAppId(match.id);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [ready, user, jobId]);

  const applyHref = `/jobs/${jobId}/apply`;
  const loginNext = `/login?next=${encodeURIComponent(applyHref)}`;

  return (
    <aside className="rounded-2xl border border-border bg-surface p-6 shadow-card lg:sticky lg:top-24">
      <div className="flex items-center gap-2 text-xs font-semibold text-trust">
        <ShieldCheck size={16} weight="fill" aria-hidden="true" />
        Screened before employer release
      </div>

      <h2 className="mt-3 font-display text-lg font-bold text-text">
        Interested in {jobTitle}?
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-muted-fg">
        Your resume and contact details stay private during screening and are
        only shared with the hiring organization if shortlisted, with your
        explicit consent.
      </p>

      {closingDate && (
        <p className="mt-3 text-xs text-text-secondary tabular-nums">
          Applications close on{" "}
          <span className="font-semibold text-text">{closingDate}</span>.
        </p>
      )}

      <div className="mt-5 space-y-2.5">
        {!ready ? (
          <div className="h-11 animate-pulse rounded-md bg-subtle" />
        ) : user?.role === "CANDIDATE" ? (
          existingAppId ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-lg border border-trust/30 bg-trust-soft px-3.5 py-2.5 text-xs font-medium text-trust">
                <CheckCircle size={16} weight="fill" aria-hidden="true" />
                You have already applied to this role.
              </div>
              <Button asChild variant="secondary" className="w-full">
                <Link href={`/candidate/applications/${existingAppId}`}>
                  Track application status
                  <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : (
            <Button asChild size="lg" className="w-full">
              <Link href={applyHref}>
                Apply with resume
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            </Button>
          )
        ) : user ? (
          <div className="space-y-3">
            <p className="rounded-lg border border-border bg-subtle px-3.5 py-2.5 text-xs text-text-secondary">
              Signed in as <strong className="text-text">{user.role.replace(/_/g, " ")}</strong>.
              Only candidate accounts can submit job applications.
            </p>
            <Button asChild variant="secondary" className="w-full">
              <Link href={homePath}>Return to your portal</Link>
            </Button>
          </div>
        ) : (
          <>
            <Button asChild size="lg" className="w-full">
              <Link href={loginNext}>
                Sign in to apply
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="md" className="w-full">
              <Link href="/register?role=candidate">Create candidate account</Link>
            </Button>
          </>
        )}
      </div>
    </aside>
  );
}
