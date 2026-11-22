"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Field, TextSelect } from "@/components/ui/field";
import { applyToJob } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";
import { getPublicJob } from "@/lib/api/jobs";
import { listResumes, type ResumeDto } from "@/lib/api/resumes";
import type { PublicJob } from "@/lib/api/types";

export default function ApplyPage() {
  return (
    <>
      <SiteHeader />
      <Suspense
        fallback={
          <main className="mx-auto max-w-xl px-4 py-10">
            <p className="text-mute">Loading apply form…</p>
          </main>
        }
      >
        <ApplyBody />
      </Suspense>
    </>
  );
}

function ApplyBody() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, ready } = useAuth();
  const [job, setJob] = useState<PublicJob | null>(null);
  const [resumes, setResumes] = useState<ResumeDto[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace(`/login`);
      return;
    }
    if (user.role !== "CANDIDATE") {
      setLoadError("Only candidate accounts can apply to roles.");
      return;
    }

    const controller = new AbortController();
    (async () => {
      try {
        const [jobData, resumeData] = await Promise.all([
          getPublicJob(params.id, controller.signal),
          listResumes(controller.signal),
        ]);
        setJob(jobData);
        setResumes(resumeData);
        const primary =
          resumeData.find((r) => r.isDefault && r.status === "READY") ??
          resumeData.find((r) => r.status === "READY");
        setResumeId(primary?.id ?? "");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError(
          err instanceof ApiError ? err.message : "Could not load apply form.",
        );
      }
    })();
    return () => controller.abort();
  }, [ready, user, params.id, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setError("Consent is required before we can screen and release your application.");
      return;
    }
    if (!resumeId) {
      setError("Choose a READY resume (upload one from your candidate desk).");
      return;
    }
    setError(null);
    setPending(true);
    try {
      await applyToJob(params.id, {
        resumeId,
        consentAccepted: true,
        consentVersion: "v1",
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit application.");
    } finally {
      setPending(false);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <h1 className="font-display text-3xl font-bold">Cannot apply</h1>
        <p className="mt-3 text-mute">{loadError}</p>
        <Link href="/jobs" className="mt-4 inline-block font-semibold underline">
          Back to board
        </Link>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <p className="text-mute">Loading apply form…</p>
      </main>
    );
  }

  if (done) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-16">
        <div className="rounded-[4px] border-2 border-trust bg-paper-elevated p-8 shadow-hard">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-trust">
            Application received
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
            You’re in the screening queue
          </h1>
          <p className="mt-3 text-mute">
            {job.organization?.name ?? "The employer"} won’t see this yet. IndustryHires reviews
            next — watch My applications for status.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/candidate/applications">Track application</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/jobs">Browse more roles</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const readyResumes = resumes.filter((r) => r.status === "READY");

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:px-6">
      <button
        type="button"
        className="text-sm font-semibold underline-offset-4 hover:underline"
        onClick={() => router.back()}
      >
        ← Back
      </button>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">Apply</h1>
      <p className="mt-2 text-mute">
        {job.title} · {job.organization?.name}
      </p>

      <form className="mt-8 flex flex-col gap-5" onSubmit={onSubmit}>
        <Field label="Resume" htmlFor="resume" hint="Only READY resumes can be attached.">
          {readyResumes.length === 0 ? (
            <p className="text-sm text-mute">
              No READY resume yet.{" "}
              <Link href="/candidate/resumes" className="font-semibold underline">
                Upload one
              </Link>
              .
            </p>
          ) : (
            <TextSelect
              id="resume"
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
            >
              {readyResumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.fileName}
                  {r.isDefault ? " (primary)" : ""}
                </option>
              ))}
            </TextSelect>
          )}
        </Field>

        <label className="flex cursor-pointer items-start gap-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-4">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-[var(--signal)]"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span className="text-sm leading-relaxed">
            I consent to IndustryHires screening this application and, if released, sharing my
            profile and resume with {job.organization?.name ?? "the employer"}.
          </span>
        </label>

        {error ? (
          <p className="text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={pending || readyResumes.length === 0}>
          {pending ? "Submitting…" : "Submit application"}
        </Button>
      </form>
    </main>
  );
}
