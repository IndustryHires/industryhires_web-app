"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle,
  FilePdf,
  ShieldCheck,
  UploadSimple,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { RequireAuth } from "@/components/auth/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { getPublicJob } from "@/lib/api/jobs";
import { getMyCandidateProfile } from "@/lib/api/candidates";
import { listResumes, uploadResumeFile } from "@/lib/api/resumes";
import { applyToJob } from "@/lib/api/applications";
import { ApiError } from "@/lib/api/client";
import { formatBytes, formatShortDate, jobLocationLabel } from "@/lib/jobs-format";

const CONSENT_VERSION = "v1.0";

function ApplyWorkflowInner() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const jobQuery = useQuery({
    queryKey: ["public", "job", jobId],
    queryFn: ({ signal }) => getPublicJob(jobId, signal),
    enabled: Boolean(jobId),
  });

  const profileQuery = useQuery({
    queryKey: ["candidate", "profile"],
    queryFn: ({ signal }) => getMyCandidateProfile(signal),
  });

  const resumesQuery = useQuery({
    queryKey: ["candidate", "resumes"],
    queryFn: ({ signal }) => listResumes(signal),
  });

  const readyResumes = (resumesQuery.data ?? []).filter((r) => r.status === "READY");
  const activeResumeId =
    selectedResumeId ||
    readyResumes.find((r) => r.isDefault)?.id ||
    readyResumes[0]?.id ||
    "";

  async function handleInlineUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const created = await uploadResumeFile(file);
      await queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      if (created.status === "READY") {
        setSelectedResumeId(created.id);
        toast.success("Resume uploaded and selected.");
      } else {
        toast.warning(`Resume uploaded with status: ${created.status}`);
      }
    } catch (err) {
      toast.error(err instanceof ApiError || err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const applyMutation = useMutation({
    mutationFn: () => {
      if (!activeResumeId) {
        throw new Error("Please select or upload a READY resume.");
      }
      if (!consentAccepted) {
        throw new Error("You must accept the screening & sharing consent to apply.");
      }
      return applyToJob(jobId, {
        resumeId: activeResumeId,
        consentAccepted: true,
        consentVersion: CONSENT_VERSION,
      });
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["candidate", "applications"] });
      setSubmittedAppId(created.id);
      toast.success("Application submitted for IndustryHires screening.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Unable to submit application.",
      );
    },
  });

  if (jobQuery.isLoading || resumesQuery.isLoading) {
    return <ListSkeleton rows={3} />;
  }

  if (jobQuery.isError || !jobQuery.data) {
    return (
      <ErrorPanel
        title="Role unavailable"
        message="This opening could not be loaded or is no longer accepting applications."
      />
    );
  }

  const job = jobQuery.data;
  const profile = profileQuery.data;

  if (submittedAppId) {
    return (
      <div className="rounded-2xl border border-trust/35 bg-surface p-8 shadow-card">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-trust-soft text-trust">
          <CheckCircle size={24} weight="fill" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-text">
          Application submitted
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-text-secondary">
          Your application for <strong className="text-text">{job.title}</strong> is now in the
          IndustryHires screening queue. We will notify you once reviewed or shortlisted.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="md">
            <Link href={`/candidate/applications/${submittedAppId}`}>
              Track this application
            </Link>
          </Button>
          <Button asChild size="md" variant="secondary">
            <Link href="/jobs">Browse more roles</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/jobs/${job.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg hover:text-text"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to role details
      </Link>

      {/* Job Context */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-card">
        <p className="text-xs font-medium text-muted-fg">Applying for</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-text">{job.title}</h1>
        <p className="mt-1 text-xs text-text-secondary">
          {job.organization?.name ?? "Verified Organization"} · {jobLocationLabel(job)}
        </p>
      </section>

      {/* Step 1: Resume Selection */}
      <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-text">
              1. Select a verified resume
            </h2>
            <p className="mt-0.5 text-xs text-muted-fg">
              An immutable snapshot of your selected resume will be attached to this application.
            </p>
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="sr-only"
              aria-label="Upload a new resume"
              onChange={(e) => handleInlineUpload(e.target.files?.[0])}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <UploadSimple size={14} aria-hidden="true" />
              Upload new resume
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {readyResumes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border-strong p-5 text-center text-xs text-muted-fg">
              You have no READY resumes yet. Click{" "}
              <strong className="text-text">Upload new resume</strong> above (PDF/DOC/DOCX, 10 KB–5 MB) to continue.
            </div>
          ) : (
            readyResumes.map((r) => {
              const checked = r.id === activeResumeId;
              return (
                <label
                  key={r.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition-colors ${
                    checked
                      ? "border-accent bg-accent-soft/40"
                      : "border-border bg-canvas hover:border-border-strong"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="resumeId"
                      value={r.id}
                      checked={checked}
                      onChange={() => setSelectedResumeId(r.id)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <FilePdf size={20} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {r.fileName}
                      </p>
                      <p className="text-xs text-muted-fg tabular-nums">
                        {formatBytes(r.sizeBytes)} · Uploaded {formatShortDate(r.createdAt)}
                        {r.isDefault ? " · Primary" : ""}
                      </p>
                    </div>
                  </div>
                </label>
              );
            })
          )}
        </div>
      </section>

      {/* Step 2: Profile Snapshot Check */}
      {profile && (
        <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-text">
              2. Profile snapshot
            </h2>
            <Link
              href="/candidate/profile"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Edit profile
            </Link>
          </div>
          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-canvas p-3">
              <dt className="text-muted-fg">Candidate</dt>
              <dd className="mt-0.5 font-semibold text-text">{profile.fullName}</dd>
            </div>
            <div className="rounded-lg border border-border bg-canvas p-3">
              <dt className="text-muted-fg">Current role</dt>
              <dd className="mt-0.5 font-semibold text-text">
                {profile.designation || "Not set"}
              </dd>
            </div>
            <div className="rounded-lg border border-border bg-canvas p-3">
              <dt className="text-muted-fg">City / Experience</dt>
              <dd className="mt-0.5 font-semibold text-text tabular-nums">
                {profile.currentCity || "Gujarat"} ·{" "}
                {profile.totalExperienceYears != null
                  ? `${profile.totalExperienceYears} yrs`
                  : "Exp not set"}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* Step 3: Explicit Auditable Consent */}
      <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
        <div className="flex items-center gap-2 text-xs font-semibold text-accent">
          <ShieldCheck size={16} weight="fill" aria-hidden="true" />
          3. Auditable screening &amp; sharing consent ({CONSENT_VERSION})
        </div>
        <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-canvas p-4">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="text-xs leading-relaxed text-text-secondary">
            I consent to IndustryHires screening my application and sharing my
            candidate details and resume with the relevant employer or
            recruitment agency if shortlisted. Read our{" "}
            <Link href="/privacy" className="font-semibold text-accent underline underline-offset-2">
              Privacy &amp; Consent Policy
            </Link>
            .
          </span>
        </label>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <Button asChild variant="secondary">
            <Link href={`/jobs/${job.id}`}>Cancel</Link>
          </Button>
          <Button
            type="button"
            size="lg"
            loading={applyMutation.isPending}
            disabled={!activeResumeId || !consentAccepted}
            onClick={() => applyMutation.mutate()}
          >
            Submit application
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function ApplyJobPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <RequireAuth roles={["CANDIDATE"]}>
          <ApplyWorkflowInner />
        </RequireAuth>
      </main>
      <SiteFooter />
    </div>
  );
}
