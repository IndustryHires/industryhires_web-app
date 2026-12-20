"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  deleteResume,
  getResumeDownloadUrl,
  listResumes,
  setDefaultResume,
  uploadResumeFile,
  type ResumeDto,
} from "@/lib/api/resumes";
import { ApiError } from "@/lib/api/client";
import { formatBytes, formatShortDate } from "@/lib/jobs-format";
import { cn } from "@/lib/cn";

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MIN_BYTES = 10 * 1024;
const MAX_BYTES = 5 * 1024 * 1024;

/** Shown under a resume that cannot be used yet. */
const RESUME_HELP: Record<string, string> = {
  PENDING_UPLOAD: "The upload did not finish. Delete it and try again.",
  QUARANTINED: "Our team is checking this file. You can use it once the check is done.",
  REJECTED: "We could not accept this file. Delete it and upload another copy.",
};

export default function CandidateResumesPage() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadStage, setUploadStage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ResumeDto | null>(null);

  const resumesQuery = useQuery({
    queryKey: ["candidate", "resumes"],
    queryFn: ({ signal }) => listResumes(signal),
  });

  const resumes = resumesQuery.data ?? [];
  const quotaUsed = resumes.length;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Only PDF, DOC, or DOCX resume files are supported.");
      return;
    }
    if (file.size < MIN_BYTES) {
      toast.error("This file is too small. It must be at least 10 KB.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("This file is larger than 5 MB.");
      return;
    }
    if (quotaUsed >= 5) {
      toast.error("You already have 5 resumes. Delete one first.");
      return;
    }

    try {
      const created = await uploadResumeFile(file, (stage) => {
        if (stage === "presign") setUploadStage("Getting ready");
        if (stage === "upload") setUploadStage("Uploading your resume");
        if (stage === "confirm") setUploadStage("Checking the file");
      });
      await queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      if (created.status === "READY") toast.success("Resume added. You can use it now.");
      else toast.info("Resume added. We need to check it before you can use it.");
    } catch (err) {
      toast.error(
        err instanceof ApiError || err instanceof Error ? err.message : "Resume upload failed.",
      );
    } finally {
      setUploadStage(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const defaultMutation = useMutation({
    mutationFn: setDefaultResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      toast.success("Primary resume updated.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not change your main resume.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteResume,
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      toast.success("Resume removed from your library.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not delete resume.");
    },
  });

  async function handleDownload(resumeId: string) {
    try {
      const { url } = await getResumeDownloadUrl(resumeId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not open the resume.");
    }
  }

  const full = quotaUsed >= 5;

  return (
    <div className="space-y-3">
      <PageHeader
        title="Your resumes"
        description="Keep up to 5, and choose the right one for each job. Only you can see them until you apply."
      />

      <section
        aria-label="Add a resume"
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex flex-wrap items-center justify-between gap-5 rounded-xl border-2 border-dashed p-6 transition-colors sm:p-8",
          dragActive ? "border-(--ink) bg-(--safety-yellow)" : "border-border-strong bg-white",
        )}
      >
        <div>
          <h2 className="text-xl font-bold" aria-live="polite">
            {uploadStage ?? (full ? "You have 5 resumes" : "Add a resume")}
          </h2>
          <p className="mt-1 text-text-secondary">
            {full
              ? "Delete one to make room for another."
              : "Drop a file here or choose one. PDF or Word, up to 5 MB."}
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          aria-label="Choose resume file"
          tabIndex={-1}
          disabled={Boolean(uploadStage) || full}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <Button
          type="button"
          size="lg"
          loading={Boolean(uploadStage)}
          disabled={full}
          onClick={() => inputRef.current?.click()}
        >
          Choose file
        </Button>
      </section>

      {resumesQuery.isLoading ? (
        <ListSkeleton rows={2} />
      ) : resumesQuery.isError ? (
        <ErrorPanel
          title="Could not load your resumes"
          message="Check your connection and try again."
          onRetry={() => resumesQuery.refetch()}
        />
      ) : resumes.length === 0 ? (
        <EmptyPanel title="No resumes yet" body="You need one before you can apply for a job." />
      ) : (
        <ul className="space-y-2">
          {resumes.map((r) => (
            <li
              key={r.id}
              className="panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-7"
            >
              <div className="min-w-0">
                <p className="text-lg font-bold break-all">{r.fileName}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <StatusBadge status={r.status} />
                  {r.isDefault && (
                    <span className="rounded-full bg-(--safety-yellow) px-3 py-0.5 text-sm font-semibold">
                      Main resume
                    </span>
                  )}
                  <span data-visual-mask className="text-sm text-muted-fg tabular-nums">
                    {formatBytes(r.sizeBytes)}, added {formatShortDate(r.createdAt)}
                  </span>
                </div>
                {RESUME_HELP[r.status] && (
                  <p className="mt-2 text-sm text-text-secondary">{RESUME_HELP[r.status]}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {r.status === "READY" && !r.isDefault && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={defaultMutation.isPending && defaultMutation.variables === r.id}
                    onClick={() => defaultMutation.mutate(r.id)}
                  >
                    Set as main
                  </Button>
                )}
                {r.status === "READY" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDownload(r.id)}
                  >
                    Open
                  </Button>
                )}
                <Button type="button" size="sm" variant="ghost" onClick={() => setDeleteTarget(r)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this resume?"
        description={`"${deleteTarget?.fileName ?? ""}" will be removed from your list. Jobs you already applied for keep their copy.`}
        confirmLabel="Delete resume"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
