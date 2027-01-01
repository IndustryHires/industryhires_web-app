"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { Facts, Notice, PageHeader, Panel, Tags } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import {
  forceApproveResume,
  getAdminCandidate,
  setCandidateDisabled,
  setCandidateVerified,
} from "@/lib/api/admin";
import { errorText } from "@/lib/api/client";
import { getResumeDownloadUrl } from "@/lib/api/resumes";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { formatBytes, formatDateTime } from "@/lib/jobs-format";
import { departmentLabel, noticeLabel, payRange, rupees, yearsLabel } from "@/lib/labels";
import { employmentStatusLabel, jobSearchStatusLabel } from "@/lib/profile-options";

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

  const taxonomies = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  }).data;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "candidate", id] });
    queryClient.invalidateQueries({ queryKey: ["admin", "candidates"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const verifyMutation = useMutation({
    mutationFn: (verified: boolean) => setCandidateVerified(id, verified),
    onSuccess: (_, verified) => {
      invalidate();
      toast.success(verified ? "Profile marked as checked." : "Profile check removed.");
    },
    onError: (err) => {
      toast.error(errorText(err, "Could not change the profile check."));
    },
  });

  const statusMutation = useMutation({
    mutationFn: (disabled: boolean) =>
      setCandidateDisabled(id, disabled, reason.trim() || undefined),
    onSuccess: (_, disabled) => {
      setStatusOpen(false);
      setReason("");
      invalidate();
      toast.success(disabled ? "Account turned off." : "Account turned on.");
    },
    onError: (err) => {
      toast.error(errorText(err, "Could not update account status."));
    },
  });

  const forceApproveMutation = useMutation({
    mutationFn: (resumeId: string) => forceApproveResume(resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "candidate", id] });
      toast.success("Resume approved.");
    },
    onError: (err) => {
      toast.error(errorText(err, "Could not approve the resume."));
    },
  });

  async function handleDownload(resumeId: string) {
    try {
      const { url } = await getResumeDownloadUrl(resumeId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(errorText(err, "Could not open the resume."));
    }
  }

  if (query.isLoading) return <ListSkeleton rows={3} />;
  if (query.isError || !query.data) {
    return (
      <ErrorPanel
        title="Could not open this candidate"
        message="They may have been removed, or your connection dropped."
        onRetry={() => query.refetch()}
      />
    );
  }

  const c = query.data;
  const isDisabled = c.user?.status === "DISABLED";
  const isVerified = Boolean(c.profileVerifiedAt);
  const places = (taxonomies?.locations ?? [])
    .filter((l) => c.preferredLocationIds?.includes(l.id))
    .map((l) => l.name);
  const samePhone = c.duplicateHints?.samePhoneCandidateIds ?? [];

  return (
    <div className="space-y-3">
      <BackLink href="/admin/candidates">All candidates</BackLink>
      <PageHeader
        title={c.fullName}
        description={[c.designation, c.currentCompany && `at ${c.currentCompany}`]
          .filter(Boolean)
          .join(" ")}
        badge={
          <>
            <StatusBadge status={c.user?.status ?? "ACTIVE"} />
            {c.profileVerifiedAt && (
              <span data-visual-mask className="text-sm text-text-secondary">
                Profile checked {formatDateTime(c.profileVerifiedAt)}
              </span>
            )}
          </>
        }
        actions={
          <>
            <Button
              type="button"
              variant={isVerified ? "secondary" : "primary"}
              loading={verifyMutation.isPending}
              onClick={() => verifyMutation.mutate(!isVerified)}
            >
              {isVerified ? "Remove profile check" : "Mark profile as checked"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setStatusOpen(true)}>
              {isDisabled ? "Turn account on" : "Turn account off"}
            </Button>
          </>
        }
      />

      {samePhone.length > 0 && (
        <Notice tone="warn" title="Another account has the same phone number">
          <ul className="flex flex-wrap gap-x-4">
            {samePhone.map((other, i) => (
              <li key={other}>
                <Link href={`/admin/candidates/${other}`} className="link">
                  Open account {i + 1}
                </Link>
              </li>
            ))}
          </ul>
        </Notice>
      )}

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel title="Work and education">
          <Facts
            columns={3}
            items={[
              { label: "Total experience", value: yearsLabel(c.totalExperienceYears) },
              { label: "Plant experience", value: yearsLabel(c.industrialExperienceYears) },
              { label: "Department", value: departmentLabel(c.department?.name) },
              { label: "Qualification", value: c.qualification?.name },
              { label: "Specialization", value: c.specialization },
              {
                label: "Working now",
                value:
                  c.currentEmploymentStatus && employmentStatusLabel(c.currentEmploymentStatus),
              },
              {
                label: "Looking for a job",
                value: c.jobSearchStatus && jobSearchStatusLabel(c.jobSearchStatus),
              },
              { label: "Notice period", value: noticeLabel(c.noticePeriodDays) },
              {
                label: "Current pay",
                value: c.currentSalary != null && `${rupees(c.currentSalary)} a year`,
              },
              { label: "Pay they want", value: payRange(c.expectedSalaryMin, c.expectedSalaryMax) },
              { label: "Wants to work in", value: places.join(", ") },
            ]}
          />
          <h3 className="mb-2 mt-7 text-sm text-muted-fg">Skills</h3>
          <Tags items={(c.skills ?? []).flatMap((s) => (s.skill ? [s.skill.name] : []))} />
        </Panel>

        <Panel title="Contact and account">
          <Facts
            columns={1}
            items={[
              {
                label: "Phone",
                value: c.user?.phone && (
                  <a href={`tel:${c.user.phone}`} className="link">
                    {c.user.phone}
                  </a>
                ),
              },
              {
                label: "Email",
                value: c.user?.email && (
                  <a href={`mailto:${c.user.email}`} className="link break-all">
                    {c.user.email}
                  </a>
                ),
              },
              {
                label: "Email confirmed",
                value: c.user?.emailVerifiedAt ? formatDateTime(c.user.emailVerifiedAt) : "No",
              },
              { label: "City", value: c.currentCity },
              { label: "Joined", value: formatDateTime(c.createdAt) },
            ]}
          />
        </Panel>
      </div>

      <Panel title="Resumes">
        {!c.resumes?.length ? (
          <p className="text-text-secondary">No resume added yet.</p>
        ) : (
          <ul className="-my-2 divide-y divide-border">
            {c.resumes.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="font-bold break-all">{r.fileName}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-muted-fg">
                    <StatusBadge status={r.status} />
                    {r.isDefault && <span>Main resume</span>}
                    <span data-visual-mask>
                      {formatBytes(r.sizeBytes)}, added {formatDateTime(r.createdAt)}
                    </span>
                  </div>
                  {r.status === "QUARANTINED" && (
                    <p className="mt-2 text-sm text-text-secondary">
                      The automatic check did not pass this file. Open it, and approve it only if it
                      is a real resume.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.status !== "PENDING_UPLOAD" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDownload(r.id)}
                    >
                      Open
                    </Button>
                  )}
                  {r.status === "QUARANTINED" && (
                    <Button
                      type="button"
                      size="sm"
                      loading={
                        forceApproveMutation.isPending && forceApproveMutation.variables === r.id
                      }
                      disabled={forceApproveMutation.isPending}
                      onClick={() => forceApproveMutation.mutate(r.id)}
                    >
                      Approve file
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        destructive={!isDisabled}
        title={isDisabled ? "Turn this account on?" : "Turn this account off?"}
        description={
          isDisabled
            ? "They will be able to sign in and apply again."
            : "They will be signed out everywhere and will not be able to sign in."
        }
        confirmLabel={isDisabled ? "Turn on" : "Turn off"}
        loading={statusMutation.isPending}
        onConfirm={() => statusMutation.mutate(!isDisabled)}
      >
        <Field
          label="Reason"
          htmlFor="candidate-status-reason"
          hint="Kept in the audit log for our team."
        >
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
