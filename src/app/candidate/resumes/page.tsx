"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { ApiError } from "@/lib/api/client";
import {
  listResumes,
  setDefaultResume,
  uploadResumeFile,
  type ResumeDto,
} from "@/lib/api/resumes";

export default function CandidateResumesPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<ResumeDto[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listResumes(controller.signal)
      .then((data) => {
        setItems(data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load resumes.");
      });
    return () => controller.abort();
  }, [reload]);

  async function makePrimary(id: string) {
    try {
      await setDefaultResume(id);
      setMessage("Primary resume updated.");
      setReload((n) => n + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update primary resume.");
    }
  }

  async function onFileChange(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      await uploadResumeFile(file);
      setMessage("Resume uploaded and marked READY.");
      setReload((n) => n + 1);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Upload failed. Check R2 is configured on the API.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Resumes"
        title="Resume library"
        description="PDF / DOC / DOCX up to 5 MB. Files go to private R2 via presigned upload."
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            />
            <Button
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? "Uploading…" : "Upload resume"}
            </Button>
          </>
        }
      />
      {message ? (
        <p className="mb-4 text-sm font-medium text-trust" role="status">
          {message}
        </p>
      ) : null}
      {error && status === "ok" ? (
        <p className="mb-4 text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" && items.length === 0 ? (
        <EmptyPanel
          title="No resumes yet"
          body="Upload a PDF so you can apply to screened plant roles."
          action={
            <Button disabled={uploading} onClick={() => inputRef.current?.click()}>
              Upload resume
            </Button>
          }
        />
      ) : null}
      {status === "ok" && items.length > 0 ? (
        <ul className="grid gap-3">
          {items.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{r.fileName}</p>
                  <StatusBadge
                    tone={
                      r.status === "READY"
                        ? "trust"
                        : r.status === "REJECTED"
                          ? "danger"
                          : "warn"
                    }
                  >
                    {r.status}
                  </StatusBadge>
                  {r.isDefault ? <StatusBadge tone="signal">Primary</StatusBadge> : null}
                </div>
                <p className="mt-1 text-sm text-mute">
                  Uploaded {new Date(r.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              {r.status === "READY" && !r.isDefault ? (
                <Button variant="secondary" onClick={() => makePrimary(r.id)}>
                  Make primary
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
