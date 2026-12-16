"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, FileText, ShieldCheck, UploadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, TextArea } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  getMyOrganization,
  submitOrgVerification,
  uploadVerificationDocument,
} from "@/lib/api/organizations";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/jobs-format";

export default function OrgVerificationPage() {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [documentKey, setDocumentKey] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notes, setNotes] = useState("");

  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PDF, JPG, or PNG verification document.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Verification document must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const key = await uploadVerificationDocument(file);
      setDocumentKey(key);
      setUploadedFileName(file.name);
      toast.success("Verification document uploaded privately.");
    } catch (err) {
      toast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Document upload failed.",
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const submitMutation = useMutation({
    mutationFn: () =>
      submitOrgVerification({
        documentKey: documentKey || undefined,
        notes: notes.trim() || undefined,
      }),
    onSuccess: () => {
      setDocumentKey("");
      setUploadedFileName("");
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["org", "me"] });
      toast.success("Verification submitted for admin review.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not submit verification.",
      );
    },
  });

  if (orgQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorPanel
        message="Unable to load verification status."
        onRetry={() => orgQuery.refetch()}
      />
    );
  }

  const { organization: org, membership } = orgQuery.data;
  const canEdit = membership.role === "OWNER" || membership.role === "ADMIN";
  const isVerified = org.verificationStatus === "VERIFIED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-text">
              Organization Verification
            </h1>
            <StatusBadge status={org.verificationStatus} />
          </div>
          <p className="mt-1 text-sm text-muted-fg">
            Verification confirms your organization’s identity before roles can be submitted for publication.
          </p>
        </div>
      </div>

      {isVerified ? (
        <section className="flex items-start gap-3.5 rounded-2xl border border-trust/35 bg-trust-soft/60 p-6">
          <CheckCircle size={24} weight="fill" className="mt-0.5 shrink-0 text-trust" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-text">
              {org.name} is verified
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Your hiring team can submit job postings for moderation and receive screened candidate releases.
            </p>
          </div>
        </section>
      ) : !canEdit ? (
        <div className="rounded-xl border border-border bg-subtle/70 p-5 text-sm text-text-secondary">
          Only organization Owners or Admins can submit verification documents.
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="space-y-5 rounded-xl border border-border bg-surface p-6 shadow-card"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-accent">
            <ShieldCheck size={16} weight="fill" aria-hidden="true" />
            Submit verification package
          </div>

          <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-5">
            <p className="text-sm font-semibold text-text">
              Supporting document (GST Certificate, Factory License, or Incorporation Letter)
            </p>
            <p className="mt-1 text-xs text-muted-fg">
              PDF, JPG, or PNG · Max 5 MB · Stored privately in encrypted object storage
            </p>

            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="sr-only"
              aria-label="Upload verification document"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <UploadSimple size={14} aria-hidden="true" />
                {uploadedFileName ? "Replace document" : "Upload document"}
              </Button>
              {uploadedFileName && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-trust">
                  <FileText size={14} aria-hidden="true" />
                  {uploadedFileName}
                </span>
              )}
            </div>
          </div>

          <Field
            label="Verification notes"
            htmlFor="verif-notes"
            hint="Share GSTIN, plant unit address, or HR contact details to expedite admin verification."
          >
            <TextArea
              id="verif-notes"
              rows={3}
              placeholder="e.g., GSTIN 24XXXXX1234X1Z5 · Ankleshwar GIDC Unit II"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              size="md"
              loading={submitMutation.isPending}
              disabled={!documentKey && !notes.trim()}
            >
              Submit for admin verification
            </Button>
          </div>
        </form>
      )}

      {/* Verification History */}
      <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-base font-bold text-text">
          Verification History
        </h2>
        <div className="mt-4">
          {org.verifications && org.verifications.length > 0 ? (
            <ul className="divide-y divide-border">
              {org.verifications.map((v) => (
                <li key={v.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={v.status} />
                    <time
                      data-visual-mask
                      className="text-xs text-muted-fg tabular-nums"
                    >
                      {formatDateTime(v.reviewedAt ?? v.createdAt)}
                    </time>
                  </div>
                  {v.notes && (
                    <p className="mt-2 text-xs text-text-secondary">{v.notes}</p>
                  )}
                  {v.documentKey && (
                    <p className="mt-1 font-mono-code text-[11px] text-muted-fg">
                      Document attached
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-fg">
              No verification records submitted yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
