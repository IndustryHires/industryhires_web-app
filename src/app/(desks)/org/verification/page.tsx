"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, TextArea } from "@/components/ui/field";
import { Notice, PageHeader, Panel } from "@/components/ui/page";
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
      toast.error("Choose a PDF, JPG or PNG file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("This file is larger than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const key = await uploadVerificationDocument(file);
      setDocumentKey(key);
      setUploadedFileName(file.name);
      toast.success("Document uploaded.");
    } catch (err) {
      toast.error(
        err instanceof ApiError || err instanceof Error ? err.message : "Document upload failed.",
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
      toast.error(err instanceof ApiError ? err.message : "Could not submit verification.");
    },
  });

  if (orgQuery.isLoading) return <ListSkeleton rows={3} />;
  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorPanel
        title="Could not load this page"
        message="Check your connection and try again."
        onRetry={() => orgQuery.refetch()}
      />
    );
  }

  const { organization: org, membership } = orgQuery.data;
  const canEdit = membership.role === "OWNER" || membership.role === "ADMIN";
  const status = org.verificationStatus;
  // The API refuses a new request while one is open or already approved.
  const canSubmit = canEdit && (status === "UNVERIFIED" || status === "REJECTED");
  const records = org.verifications ?? [];
  const refusal = records.find((v) => v.status === "REJECTED")?.notes;

  return (
    <div className="space-y-3">
      <PageHeader
        title="Verification"
        description="We check that your organization is real before your jobs go live. Job seekers see a verified mark next to your name."
        badge={<StatusBadge status={status} />}
      />

      {status === "VERIFIED" && (
        <Notice tone="trust" title={`${org.name} is verified`}>
          You can send jobs for review and receive candidates.
        </Notice>
      )}
      {status === "PENDING" && (
        <Notice tone="warn" title="We are checking your documents">
          You will get a message here when we finish. You can write job drafts in the meantime.
        </Notice>
      )}
      {status === "REJECTED" && (
        <Notice tone="danger" title="We could not verify your organization">
          {refusal ?? "Please send us a clearer document or more details."}
        </Notice>
      )}
      {!canEdit && (status === "UNVERIFIED" || status === "REJECTED") && (
        <Notice title="An owner or admin has to do this">
          Ask one of them to send your documents.
        </Notice>
      )}

      {canSubmit && (
        <Panel title={status === "REJECTED" ? "Send it again" : "Send your documents"}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMutation.mutate();
            }}
            className="space-y-6"
          >
            <div className="well flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="font-bold break-all">
                  {uploadedFileName || "GST certificate, factory license or incorporation letter"}
                </p>
                <p className="text-sm text-text-secondary">
                  {uploadedFileName
                    ? "Uploaded. Only our team can open it."
                    : "PDF, JPG or PNG, up to 5 MB. Only our team can open it."}
                </p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="sr-only"
                tabIndex={-1}
                aria-label="Upload verification document"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="secondary"
                className="bg-white"
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploadedFileName ? "Choose another file" : "Choose file"}
              </Button>
            </div>

            <Field
              label="Verification notes"
              htmlFor="verif-notes"
              hint="Your GST number, plant address or a phone number we can call helps us finish sooner."
            >
              <TextArea
                id="verif-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Field>

            <div>
              <Button
                type="submit"
                size="lg"
                loading={submitMutation.isPending}
                disabled={uploading || (!documentKey && !notes.trim())}
              >
                Submit for admin verification
              </Button>
              {!documentKey && !notes.trim() && (
                <p className="mt-2 text-sm text-muted-fg">Add a document or a note first.</p>
              )}
            </div>
          </form>
        </Panel>
      )}

      {records.length > 0 && (
        <Panel title="Your requests and our answers">
          <ul className="-my-2 divide-y divide-border">
            {records.map((v) => (
              <li key={v.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    status={v.status}
                    label={v.status === "PENDING" ? "You sent" : undefined}
                  />
                  <p data-visual-mask className="text-sm text-muted-fg tabular-nums">
                    {formatDateTime(v.reviewedAt ?? v.createdAt)}
                  </p>
                </div>
                {v.notes && <p className="mt-2 whitespace-pre-line">{v.notes}</p>}
                {v.documentKey && <p className="mt-1 text-sm text-muted-fg">Document attached</p>}
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
