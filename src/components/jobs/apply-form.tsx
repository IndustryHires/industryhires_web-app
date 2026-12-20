"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/field";
import { Facts, Notice, Panel } from "@/components/ui/page";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { applyToJob } from "@/lib/api/applications";
import { getMyCandidateProfile } from "@/lib/api/candidates";
import { errorText } from "@/lib/api/client";
import { getPublicJob } from "@/lib/api/jobs";
import { listResumes, uploadResumeFile } from "@/lib/api/resumes";
import { formatBytes, formatShortDate, jobLocationLabel } from "@/lib/jobs-format";
import { noticeLabel, payRange, yearsLabel } from "@/lib/labels";
import { useMyApplication } from "@/lib/use-my-application";

/** Saved with each application. Change it whenever the consent sentence changes. */
const CONSENT_VERSION = "v1.0";

export function ApplyForm({ jobId }: { jobId: string }) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const mine = useMyApplication(jobId);

  const [chosenId, setChosenId] = useState("");
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  const jobQuery = useQuery({
    queryKey: ["public", "job", jobId],
    queryFn: ({ signal }) => getPublicJob(jobId, signal),
    enabled: Boolean(jobId),
  });
  const profile = useQuery({
    queryKey: ["candidate", "profile"],
    queryFn: ({ signal }) => getMyCandidateProfile(signal),
  }).data;
  const resumes = useQuery({
    queryKey: ["candidate", "resumes"],
    queryFn: ({ signal }) => listResumes(signal),
  });

  const usable = (resumes.data ?? []).filter((r) => r.status === "READY");
  const resumeId = chosenId || (usable.find((r) => r.isDefault)?.id ?? usable[0]?.id ?? "");

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const created = await uploadResumeFile(file);
      await queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      if (created.status === "READY") {
        setChosenId(created.id);
        toast.success("Resume uploaded and selected.");
      } else {
        toast.warning("Your resume is uploaded, but we must check it before you can use it.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "The upload did not work. Try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const apply = useMutation({
    mutationFn: () =>
      applyToJob(jobId, { resumeId, consentAccepted: true, consentVersion: CONSENT_VERSION }),
    onSuccess: (created) => {
      setSentId(created.id);
      queryClient.invalidateQueries({ queryKey: ["candidate", "applications"] });
      toast.success("Your application is sent.");
    },
  });

  if (jobQuery.isLoading || resumes.isLoading) return <ListSkeleton rows={3} />;
  if (jobQuery.isError || !jobQuery.data) {
    return (
      <div className="space-y-4">
        <ErrorPanel
          title="You cannot apply for this job now"
          message="It may have closed, or your connection dropped."
          onRetry={() => jobQuery.refetch()}
        />
        <BackLink href="/jobs">All jobs</BackLink>
      </div>
    );
  }
  const job = jobQuery.data;

  if (sentId) {
    return (
      <div className="page-copy">
        <h1 className="display page-title">Application submitted</h1>
        <p className="page-lead">
          We have your application for {job.title}. We will review it and tell you when something
          changes.
        </p>
        <div className="actions">
          <Link href={`/candidate/applications/${sentId}`} className="button button-ink">
            Track this application
          </Link>
          <Link href="/jobs" className="button button-white">
            Find more jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <BackLink href={`/jobs/${job.id}`}>Back to the job</BackLink>
      <div className="px-2 pt-3 pb-7 sm:px-3">
        <p className="text-lg">You are applying for</p>
        <h1 className="display mt-1 text-[clamp(2.25rem,4.4vw,4rem)] text-balance">{job.title}</h1>
        <p className="mt-3 text-lg">
          {job.organization?.name}, {jobLocationLabel(job)}
        </p>
      </div>

      {mine ? (
        <Notice
          tone="yellow"
          title="You have already applied for this job"
          action={
            <Button asChild size="lg">
              <Link href={`/candidate/applications/${mine.id}`}>See your application</Link>
            </Button>
          }
        >
          You can apply only once for each job.
        </Notice>
      ) : (
        <form
          className="grid gap-(--gap)"
          onSubmit={(e) => {
            e.preventDefault();
            apply.mutate();
          }}
        >
          <Panel
            title="1. Choose a resume"
            description="PDF, DOC or DOCX, from 10 KB to 5 MB. The employer gets this file if we shortlist you."
            actions={
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="sr-only"
                  tabIndex={-1}
                  aria-label="Upload a new resume"
                  onChange={(e) => upload(e.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant={usable.length ? "secondary" : "primary"}
                  loading={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  Upload a resume
                </Button>
              </>
            }
          >
            {usable.length === 0 ? (
              <p className="well p-5">You have no resume to send yet. Upload one to continue.</p>
            ) : (
              <div role="radiogroup" aria-label="Resume" className="grid gap-2">
                {usable.map((r) => (
                  <label
                    key={r.id}
                    className="well flex cursor-pointer items-center gap-4 p-4 transition-colors hover:bg-(--bg-canvas) has-checked:bg-(--ink) has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ink)"
                  >
                    <input
                      type="radio"
                      name="resumeId"
                      value={r.id}
                      checked={r.id === resumeId}
                      onChange={() => setChosenId(r.id)}
                      className="h-5 w-5 shrink-0 accent-(--safety-yellow)"
                    />
                    <span className="min-w-0">
                      <span className="block font-bold break-all">{r.fileName}</span>
                      <span className="block text-sm">
                        {formatBytes(r.sizeBytes)}, added {formatShortDate(r.createdAt)}
                        {r.isDefault && ", your main resume"}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </Panel>

          {profile && (
            <Panel
              title="2. Check your profile"
              description="We send a copy of it with your application."
              actions={
                <Link href="/candidate/profile" className="link">
                  Change profile
                </Link>
              }
            >
              <Facts
                columns={3}
                items={[
                  { label: "Name", value: profile.fullName },
                  { label: "Job title", value: profile.designation },
                  { label: "City", value: profile.currentCity },
                  { label: "Total experience", value: yearsLabel(profile.totalExperienceYears) },
                  { label: "Notice period", value: noticeLabel(profile.noticePeriodDays) },
                  {
                    label: "Pay you want",
                    value: payRange(profile.expectedSalaryMin, profile.expectedSalaryMax),
                  },
                ]}
              />
            </Panel>
          )}

          <Panel title={`${profile ? 3 : 2}. Agree and send`}>
            <Checkbox checked={consent} onChange={(e) => setConsent(e.target.checked)}>
              I consent to Vacenco screening my application and sharing my candidate details
              and resume with the relevant employer or recruitment agency if shortlisted. Read our{" "}
              <Link href="/privacy" className="link">
                Privacy &amp; Consent Policy
              </Link>
              .
            </Checkbox>
            {apply.isError && (
              <div role="alert" className="mt-5">
                <Notice tone="danger">
                  {errorText(apply.error, "Your application was not sent. Please try again.")}
                </Notice>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Button
                type="submit"
                size="lg"
                loading={apply.isPending}
                disabled={!resumeId || !consent}
              >
                Submit application
              </Button>
              {(!resumeId || !consent) && (
                <p className="text-sm text-muted-fg">
                  {resumeId ? "Tick the box above to continue." : "Add a resume to continue."}
                </p>
              )}
            </div>
          </Panel>
        </form>
      )}
    </>
  );
}
