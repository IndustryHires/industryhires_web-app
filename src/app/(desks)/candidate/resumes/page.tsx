"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DownloadSimple,
  FilePdf,
  Star,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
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

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MIN_BYTES = 10 * 1024;
const MAX_BYTES = 5 * 1024 * 1024;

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
      toast.error("Resume file is too small (minimum 10 KB).");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Resume file exceeds maximum size of 5 MB.");
      return;
    }
    if (quotaUsed >= 5) {
      toast.error("Maximum 5 resumes reached. Delete an older resume first.");
      return;
    }

    try {
      await uploadResumeFile(file, (stage) => {
        if (stage === "presign") setUploadStage("Preparing secure upload…");
        if (stage === "upload") setUploadStage("Uploading resume to private storage…");
        if (stage === "confirm") setUploadStage("Verifying file integrity…");
      });
      await queryClient.invalidateQueries({ queryKey: ["candidate", "resumes"] });
      toast.success("Resume uploaded and verified.");
    } catch (err) {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Resume upload failed.",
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
      toast.error(err instanceof ApiError ? err.message : "Could not update default.");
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
      toast.error(
        err instanceof ApiError ? err.message : "Unable to generate download link.",
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-text">
            Resume Library
          </h1>
          <p className="mt-1 text-sm text-muted-fg">
            Store up to 5 resumes privately. Only READY resumes can be attached to job applications.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-secondary tabular-nums">
          Quota: <span className="font-bold text-text">{quotaUsed}</span> of 5 used
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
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
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          dragActive
            ? "border-accent bg-accent-soft/50"
            : "border-border-strong bg-surface"
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <UploadSimple size={22} weight="duotone" aria-hidden="true" />
        </div>
        <h2 className="mt-3 font-display text-base font-bold text-text">
          {uploadStage ?? "Upload a resume (PDF, DOC, or DOCX)"}
        </h2>
        <p className="mt-1 text-xs text-muted-fg">
          Drag and drop here, or browse from your device · 10 KB to 5 MB max
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          aria-label="Choose resume file"
          disabled={Boolean(uploadStage) || quotaUsed >= 5}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <Button
          type="button"
          size="md"
          className="mt-4"
          loading={Boolean(uploadStage)}
          disabled={quotaUsed >= 5}
          onClick={() => inputRef.current?.click()}
        >
          Choose file
        </Button>
      </div>

      {/* Resume List */}
      {resumesQuery.isLoading ? (
        <ListSkeleton rows={3} />
      ) : resumesQuery.isError ? (
        <ErrorPanel
          message="Could not load your resumes."
          onRetry={() => resumesQuery.refetch()}
        />
      ) : resumes.length === 0 ? (
        <EmptyPanel
          title="No resumes uploaded yet"
          body="Upload at least one PDF, DOC, or DOCX resume to start applying to open industrial roles."
        />
      ) : (
        <ul className="space-y-3">
          {resumes.map((r) => (
            <li
              key={r.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-subtle text-accent">
                  <FilePdf size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-text">
                      {r.fileName}
                    </p>
                    <StatusBadge status={r.status} />
                    {r.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        <Star size={11} weight="fill" aria-hidden="true" />
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-fg tabular-nums">
                    {formatBytes(r.sizeBytes)} · Uploaded{" "}
                    <span data-visual-mask>{formatShortDate(r.createdAt)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {r.status === "READY" && !r.isDefault && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={defaultMutation.isPending}
                    onClick={() => defaultMutation.mutate(r.id)}
                  >
                    Set primary
                  </Button>
                )}
                {r.status === "READY" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDownload(r.id)}
                  >
                    <DownloadSimple size={14} aria-hidden="true" />
                    Download
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => setDeleteTarget(r)}
                >
                  <Trash size={14} aria-hidden="true" />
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
        title="Delete resume?"
        description={`Remove "${deleteTarget?.fileName ?? ""}" from your resume library? Any applications you already submitted keep their immutable resume snapshot safely.`}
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
