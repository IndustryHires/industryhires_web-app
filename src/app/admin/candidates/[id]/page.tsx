"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, DownloadSimple, FilePdf, ShieldCheck } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  forceApproveResume,
  getAdminCandidate,
  setCandidateDisabled,
  setCandidateVerified,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { formatBytes, formatDateTime, formatInrAmount } from "@/lib/jobs-format";

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-lg border border-border bg-canvas px-3.5 py-2.5">
      <dt className="text-[11px] font-medium text-muted-fg">{label}</dt>
      <dd className="mt-0.5 break-words text-xs font-medium text-text">
        {value || "—"}
      </dd>
    </div>
  );
}

const inr = (n?: number | null) => (n != null ? formatInrAmount(n) : null);

export default function AdminCandidateDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const queryClient = useQueryClient();
  const [statusOpen, setStatusOpen] = useState(false);
  const [reason, setReason] = useState("");

  const query = useQuery({
    queryKey: ["admin", "candidate", id],
    queryFn: ({ signal }) => getAdminCandidate(id, signal),
    enabled: Boolean(id),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "candidate", id] });
    queryClient.invalidateQueries({ queryKey: ["admin", "candidates"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const verifyMutation = useMutation({
    mutationFn: (verified: boolean) => setCandidateVerified(id, verified),
    onSuccess: (_, verified) => {
      invalidate();
      toast.success(verified ? "Profile verified." : "Verification removed.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update verification.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: (disabled: boolean) =>
      setCandidateDisabled(id, disabled, reason.trim() || undefined),
    onSuccess: (_, disabled) => {
      setStatusOpen(false);
      setReason("");
      invalidate();
      toast.success(disabled ? "Candidate deactivated." : "Candidate reactivated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update account status.",
      );
    },
  });

  const forceApproveMutation = useMutation({
    mutationFn: (resumeId: string) => forceApproveResume(resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "candidate", id] });
      toast.success("Resume force-approved.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not force-approve resume.",
      );
    },
  });

  async function handleDownload(resumeId: string) {
    try {
      const { url } = await getResumeDownloadUrl(resumeId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not generate resume link.",
      );
    }
  }

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        message="Unable to load candidate profile."
        onRetry={() => query.refetch()}
      />
    );
  }

  const c = query.data;
  const isDisabled = c.user?.status === "DISABLED";
  const isVerified = Boolean(c.profileVerifiedAt);
  const expectedSalary =
    c.expectedSalaryMin != null || c.expectedSalaryMax != null
      ? `${inr(c.expectedSalaryMin) ?? "—"} – ${inr(c.expectedSalaryMax) ?? "—"}`
      : null;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/candidates"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-fg transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Candidates
      </Link>

      <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-3xl leading-tight text-text">
                {c.fullName}
              </h1>
              <StatusBadge status={c.user?.status ?? "ACTIVE"} />
              {isVerified && <StatusBadge status="VERIFIED" />}
            </div>
            <p className="mt-1.5 text-sm text-text-secondary">
              {c.designation ?? "Designation N/A"}
              {c.currentCompany ? ` · ${c.currentCompany}` : ""}
            </p>
            {c.profileVerifiedAt && (
              <p
                data-visual-mask
                className="mt-1 font-mono-code text-[11px] text-muted-fg"
              >
                Verified {formatDateTime(c.profileVerifiedAt)}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={isVerified ? "secondary" : "primary"}
              loading={verifyMutation.isPending}
              onClick={() => verifyMutation.mutate(!isVerified)}
            >
              <ShieldCheck size={15} aria-hidden="true" />
              {isVerified ? "Remove verification" : "Verify profile"}
            </Button>
            <Button
              type="button"
              variant={isDisabled ? "secondary" : "danger"}
              onClick={() => setStatusOpen(true)}
            >
              {isDisabled ? "Activate account" : "Deactivate account"}
            </Button>
          </div>
        </div>

        <dl className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Email" value={c.user?.email} />
          <Detail label="Phone" value={c.user?.phone} />
          <Detail
            label="Email verified"
            value={c.user?.emailVerifiedAt ? formatDateTime(c.user.emailVerifiedAt) : "No"}
          />
          <Detail label="Current city" value={c.currentCity} />
          <Detail label="Department" value={c.department?.name} />
          <Detail label="Qualification" value={c.qualification?.name} />
          <Detail label="Specialization" value={c.specialization} />
          <Detail
            label="Experience (total / industrial)"
            value={`${c.totalExperienceYears ?? "—"} / ${c.industrialExperienceYears ?? "—"} yrs`}
          />
          <Detail label="Notice period" value={c.noticePeriodDays != null ? `${c.noticePeriodDays} days` : null} />
          <Detail label="Current salary" value={inr(c.currentSalary)} />
          <Detail label="Expected salary" value={expectedSalary} />
          <Detail label="Job search status" value={c.jobSearchStatus?.replace(/_/g, " ").toLowerCase()} />
          <Detail label="Employment status" value={c.currentEmploymentStatus} />
          <Detail label="Registered" value={formatDateTime(c.createdAt)} />
        </dl>

        {c.skills && c.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-4">
            {c.skills.map((s) => (
              <span
                key={s.skill?.id ?? s.skill?.name}
                className="rounded-full border border-border bg-subtle px-2.5 py-0.5 text-xs text-text-secondary"
              >
                {s.skill?.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-text">
          Resumes ({c.resumes?.length ?? 0})
        </h2>
        {c.resumes && c.resumes.length > 0 ? (
          <ul className="mt-4 divide-y divide-border">
            {c.resumes.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FilePdf
                    size={19}
                    weight="duotone"
                    className="shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text">
                      {r.fileName}
                      {r.isDefault && (
                        <span className="ml-2 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] text-accent-soft-fg">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="font-mono-code text-[11px] text-muted-fg tabular-nums">
                      {formatBytes(r.sizeBytes)} ·{" "}
                      <span data-visual-mask>{formatDateTime(r.createdAt)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={r.status} />
                  {r.status === "QUARANTINED" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      loading={
                        forceApproveMutation.isPending &&
                        forceApproveMutation.variables === r.id
                      }
                      disabled={forceApproveMutation.isPending}
                      onClick={() => forceApproveMutation.mutate(r.id)}
                    >
                      Force approve
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDownload(r.id)}
                  >
                    <DownloadSimple size={15} aria-hidden="true" />
                    Download
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-muted-fg">No resumes uploaded.</p>
        )}
      </section>

      <ConfirmDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        destructive={!isDisabled}
        title={isDisabled ? "Activate this candidate?" : "Deactivate this candidate?"}
        description={
          isDisabled
            ? "The candidate will be able to sign in and apply again."
            : "The candidate will be signed out everywhere and blocked from signing in."
        }
        confirmLabel={isDisabled ? "Activate" : "Deactivate"}
        loading={statusMutation.isPending}
        onConfirm={() => statusMutation.mutate(!isDisabled)}
      >
        <Field label="Reason (audit log)" htmlFor="candidate-status-reason">
          <TextArea
            id="candidate-status-reason"
            rows={3}
            maxLength={2000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </ConfirmDialog>
    </div>
  );
}
