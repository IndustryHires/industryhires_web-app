"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Field, TextTextarea } from "@/components/ui/field";
import { ErrorPanel } from "@/components/ui/state-panel";
import { StatusBadge, applicationStatusTone } from "@/components/ui/status-badge";
import {
  addScreeningNote,
  getAdminApplication,
  releaseApplication,
  updateScreening,
} from "@/lib/api/admin";
import type { ApplicationDto } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";

export default function AdminScreeningDetailPage() {
  return (
    <Suspense fallback={<p className="text-mute">Loading application…</p>}>
      <AdminScreeningDetailBody />
    </Suspense>
  );
}

function AdminScreeningDetailBody() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<ApplicationDto | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getAdminApplication(params.id, controller.signal)
      .then((data) => {
        setApp(data);
        setNote(data.screening?.summary ?? "");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof ApiError ? err.message : "Could not load application.");
      });
    return () => controller.abort();
  }, [params.id]);

  async function shortlistAndRelease() {
    if (!app) return;
    setPending(true);
    setError(null);
    try {
      await updateScreening(app.id, {
        outcome: "SHORTLISTED",
        summary: note || "Shortlisted for release",
      });
      if (note.trim()) {
        try {
          await addScreeningNote(app.id, note.trim());
        } catch {
          /* note is best-effort if screening already stores summary */
        }
      }
      await releaseApplication(app.id);
      setDoneMessage("Released to the organisation. They can now see this candidate.");
      setApp({ ...app, status: "SHORTLISTED" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not release application.");
    } finally {
      setPending(false);
    }
  }

  async function reject() {
    if (!app) return;
    setPending(true);
    setError(null);
    try {
      await updateScreening(app.id, {
        outcome: "NOT_SHORTLISTED",
        summary: note || "Not shortlisted in screening",
      });
      setDoneMessage("Marked not shortlisted — employer will not receive a release.");
      setApp({ ...app, status: "NOT_SHORTLISTED" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update screening.");
    } finally {
      setPending(false);
    }
  }

  if (error && !app) {
    return <ErrorPanel body={error} onRetry={() => router.refresh()} />;
  }

  if (!app) {
    return <p className="text-mute">Loading application…</p>;
  }

  if (doneMessage) {
    return (
      <div className="mx-auto max-w-lg rounded-[4px] border-2 border-trust bg-paper-elevated p-8 shadow-hard">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-trust">
          Screening complete
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
          {app.status === "NOT_SHORTLISTED" ? "Application closed" : "Candidate released"}
        </h1>
        <p className="mt-3 text-mute">{doneMessage}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => router.push("/admin/screening")}>Back to queue</Button>
          <Button variant="secondary" asChild>
            <Link href="/admin">Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Screen application"
        title={app.candidate?.fullName ?? "Candidate"}
        description={`${app.job?.title ?? "Role"} · ${app.job?.organization?.name ?? "Organisation"}`}
        actions={
          <StatusBadge tone={applicationStatusTone(app.status)}>
            {app.status.replaceAll("_", " ")}
          </StatusBadge>
        }
      />
      {error ? (
        <p className="mb-4 text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard-sm">
          <h2 className="font-display text-xl font-bold">Candidate snapshot</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4 border-b border-mist py-2">
              <dt className="text-mute">Experience</dt>
              <dd className="font-semibold">
                {app.candidate?.totalExperienceYears ?? "—"} years
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-mist py-2">
              <dt className="text-mute">Resume</dt>
              <dd className="font-semibold">{app.resume?.fileName ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-mute">Location</dt>
              <dd className="font-semibold">{app.job?.location?.name ?? "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[4px] border-2 border-ink bg-paper-elevated p-6 shadow-hard">
          <h2 className="font-display text-xl font-bold">Screening decision</h2>
          <p className="mt-2 text-sm text-mute">
            Shortlist then release — employer visibility starts only on release.
          </p>
          <div className="mt-4">
            <Field label="Internal note" htmlFor="note">
              <TextTextarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Fit notes, gaps to verify, night-shift comfort…"
              />
            </Field>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <Button disabled={pending} onClick={shortlistAndRelease}>
              {pending ? "Working…" : "Shortlist & release"}
            </Button>
            <Button variant="secondary" disabled={pending} onClick={reject}>
              Not shortlisted
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/admin/screening">Cancel</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
