"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FilePdf, Handshake } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  downloadShortlistReport,
  listAdminJobs,
  moderateJob,
  setAdminJobStatus,
  type AdminJobStatusAction,
} from "@/lib/api/admin";
import type { PublicJob } from "@/lib/api/types";
import { ApiError } from "@/lib/api/client";
import { saveBlob } from "@/lib/save-blob";
import {
  employmentTypeLabel,
  formatShortDate,
  jobExperienceLabel,
  jobLocationLabel,
  jobSalaryLabel,
} from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

/** Mirrors the backend's allowed source states for PATCH /admin/jobs/:id/status. */
const STATUS_ACTIONS: {
  status: AdminJobStatusAction;
  label: string;
  from: string[];
  variant: "primary" | "secondary" | "danger";
}[] = [
  { status: "PUBLISHED", label: "Publish", from: ["PAUSED", "REJECTED", "EXPIRED", "CLOSED"], variant: "primary" },
  { status: "PAUSED", label: "Pause", from: ["PUBLISHED"], variant: "secondary" },
  { status: "CLOSED", label: "Close", from: ["PUBLISHED", "PAUSED", "EXPIRED"], variant: "secondary" },
  { status: "REJECTED", label: "Reject", from: ["PUBLISHED", "PAUSED"], variant: "danger" },
];

export default function AdminJobsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("PENDING_REVIEW");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PublicJob | null>(null);
  const [notes, setNotes] = useState("");

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (statusFilter !== "ALL") qs.set("status", statusFilter);

  const jobsQuery = useQuery({
    queryKey: ["admin", "jobs", statusFilter, page],
    queryFn: ({ signal }) => listAdminJobs(qs.toString(), signal),
  });

  const moderateMutation = useMutation({
    mutationFn: ({
      jobId,
      decision,
    }: {
      jobId: string;
      decision: "PUBLISHED" | "REJECTED";
    }) => moderateJob(jobId, decision, notes.trim() || undefined),
    onSuccess: (_, vars) => {
      setSelected(null);
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success(
        vars.decision === "PUBLISHED" ? "Job published live." : "Job rejected.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Moderation failed.");
    },
  });

  const [confirmClose, setConfirmClose] = useState(false);

  const statusMutation = useMutation({
    mutationFn: ({
      jobId,
      status,
    }: {
      jobId: string;
      status: AdminJobStatusAction;
    }) => setAdminJobStatus(jobId, status, notes.trim() || undefined),
    onSuccess: (_, vars) => {
      setSelected(null);
      setConfirmClose(false);
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success(`Job status set to ${vars.status.toLowerCase()}.`);
    },
    onError: (err) => {
      setConfirmClose(false);
      toast.error(err instanceof ApiError ? err.message : "Status change failed.");
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const { blob, filename } = await downloadShortlistReport(jobId);
      saveBlob(blob, filename ?? `shortlist-report-${jobId}.pdf`);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not download shortlist report.",
      );
    },
  });

  const jobSkillNames = (selected?.skills ?? [])
    .map((s) => s.skill?.name)
    .filter((n): n is string => Boolean(n));
  const jobQualificationNames = (selected?.qualifications ?? [])
    .map((q) => q.qualification?.name)
    .filter((n): n is string => Boolean(n));

  const rows = jobsQuery.data?.data ?? [];
  const total = jobsQuery.data?.meta?.total ?? rows.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Job Moderation
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Review role clarity, salary details, and agency mandate confirmations before publishing to the public board.
        </p>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="PENDING_REVIEW">Pending Review</TabsTrigger>
          <TabsTrigger value="PUBLISHED">Published</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="PAUSED">Paused</TabsTrigger>
          <TabsTrigger value="CLOSED">Closed</TabsTrigger>
          <TabsTrigger value="ALL">All</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6">
      {jobsQuery.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : jobsQuery.isError ? (
        <ErrorPanel
          message="Could not load moderation queue."
          onRetry={() => jobsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="No jobs in this moderation state"
          body="All submitted roles in this tab have been processed."
        />
      ) : (
        <>
          <DataTable
            caption="Admin job moderation list"
            rows={rows}
            rowKey={(j) => j.id}
            columns={[
              {
                key: "title",
                header: "Role",
                render: (j) => (
                  <div>
                    <p className="font-semibold text-text">{j.title}</p>
                    <p className="text-xs text-muted-fg">
                      {j.organization?.name ?? "Organization"}
                      {j.organization?.type === "AGENCY" ? " (Agency)" : ""}
                    </p>
                  </div>
                ),
              },
              {
                key: "belt",
                header: "Belt & Exp",
                render: (j) => (
                  <span className="text-xs text-text-secondary">
                    {jobLocationLabel(j)} · {jobExperienceLabel(j)}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (j) => <StatusBadge status={j.status} />,
              },
              {
                key: "action",
                header: "Review",
                align: "right",
                render: (j) => (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelected(j);
                      setNotes("");
                    }}
                  >
                    Inspect
                  </Button>
                ),
              },
            ]}
            mobileCard={(j) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-text">{j.title}</p>
                    <p className="text-xs text-muted-fg">
                      {j.organization?.name} · {jobLocationLabel(j)}
                    </p>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
                <div className="flex justify-end border-t border-border pt-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelected(j);
                      setNotes("");
                    }}
                  >
                    Inspect
                  </Button>
                </div>
              </div>
            )}
          />

          <PaginationBar
            page={page}
            limit={PAGE_LIMIT}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}
        </TabsContent>
      </Tabs>

      {/* Inspection Drawer */}
      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="right">
          {selected && (
            <>
              <SheetHeader
                title={selected.title}
                description={`${selected.organization?.name ?? "Organization"} · ${jobLocationLabel(selected)}`}
              />
              <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} />
                  {selected.organization?.verificationStatus && (
                    <StatusBadge status={selected.organization.verificationStatus} />
                  )}
                </div>

                {selected.organization?.type === "AGENCY" && (
                  <div className="rounded-xl border border-accent/35 bg-accent-soft/40 p-4">
                    <div className="flex items-center gap-1.5 font-semibold text-accent">
                      <Handshake size={16} weight="duotone" aria-hidden="true" />
                      Agency Mandate Check
                    </div>
                    <p className="mt-1.5 text-text-secondary">
                      Mandate confirmed:{" "}
                      <strong className="text-text">
                        {selected.agencyMandateConfirmed ? "Yes" : "No"}
                      </strong>
                    </p>
                    {selected.clientCompanyName && (
                      <p className="mt-1 text-text-secondary">
                        Client: <strong className="text-text">{selected.clientCompanyName}</strong> (
                        {selected.clientNamePublic ? "Public" : "Confidential"})
                      </p>
                    )}
                    {selected.agencyMandateNotes && (
                      <p className="mt-1 text-text-secondary">
                        Notes: {selected.agencyMandateNotes}
                      </p>
                    )}
                  </div>
                )}

                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-canvas p-3">
                    <dt className="text-muted-fg">Experience</dt>
                    <dd className="mt-0.5 font-semibold text-text">
                      {jobExperienceLabel(selected)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border bg-canvas p-3">
                    <dt className="text-muted-fg">Salary</dt>
                    <dd className="mt-0.5 font-semibold text-text">
                      {jobSalaryLabel(selected) ?? "Not disclosed"}
                    </dd>
                  </div>
                  {selected.designation && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Designation</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {selected.designation}
                      </dd>
                    </div>
                  )}
                  {selected.openings != null && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Openings</dt>
                      <dd className="mt-0.5 font-semibold text-text tabular-nums">
                        {selected.openings}
                      </dd>
                    </div>
                  )}
                  {selected.employmentType && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Employment type</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {employmentTypeLabel(selected.employmentType)}
                      </dd>
                    </div>
                  )}
                  {selected.shift && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Shift</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {selected.shift.replace(/_/g, " ")}
                      </dd>
                    </div>
                  )}
                  {selected.closingDate && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Closing date</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {formatShortDate(selected.closingDate)}
                      </dd>
                    </div>
                  )}
                  {selected.genderRequirement && (
                    <div className="rounded-lg border border-border bg-canvas p-3">
                      <dt className="text-muted-fg">Gender requirement</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {selected.genderRequirement.replace(/_/g, " ")}
                        {selected.genderRequirementNote && (
                          <span className="block font-normal text-text-secondary">
                            {selected.genderRequirementNote}
                          </span>
                        )}
                      </dd>
                    </div>
                  )}
                </dl>

                {jobSkillNames.length > 0 && (
                  <div>
                    <h3 className="font-semibold uppercase tracking-wider text-muted-fg">
                      Skills
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {jobSkillNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-full border border-border bg-subtle px-2.5 py-0.5 text-text"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {jobQualificationNames.length > 0 && (
                  <div>
                    <h3 className="font-semibold uppercase tracking-wider text-muted-fg">
                      Qualifications
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {jobQualificationNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-full border border-border bg-subtle px-2.5 py-0.5 text-text"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(selected.hrContactName ||
                  selected.hrContactPhone ||
                  selected.hrContactEmail ||
                  selected.agencyContactPerson) && (
                  <div className="rounded-xl border border-dashed border-border-strong bg-subtle p-4">
                    <h3 className="font-semibold uppercase tracking-wider text-muted-fg">
                      Private contacts (admin / org only)
                    </h3>
                    <dl className="mt-2 space-y-1 text-text-secondary">
                      {selected.hrContactName && (
                        <div>
                          HR contact:{" "}
                          <strong className="text-text">{selected.hrContactName}</strong>
                        </div>
                      )}
                      {selected.hrContactPhone && (
                        <div>
                          HR phone:{" "}
                          <a
                            href={`tel:${selected.hrContactPhone}`}
                            className="font-semibold text-accent hover:underline"
                          >
                            {selected.hrContactPhone}
                          </a>
                        </div>
                      )}
                      {selected.hrContactEmail && (
                        <div>
                          HR email:{" "}
                          <a
                            href={`mailto:${selected.hrContactEmail}`}
                            className="font-semibold text-accent hover:underline"
                          >
                            {selected.hrContactEmail}
                          </a>
                        </div>
                      )}
                      {selected.agencyContactPerson && (
                        <div>
                          Agency contact:{" "}
                          <strong className="text-text">
                            {selected.agencyContactPerson}
                          </strong>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold uppercase tracking-wider text-muted-fg">
                    Description
                  </h3>
                  <p className="mt-2 whitespace-pre-line leading-relaxed text-text-secondary">
                    {selected.description}
                  </p>
                </div>

                <div className="border-t border-border pt-4">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={
                      reportMutation.isPending &&
                      reportMutation.variables === selected.id
                    }
                    onClick={() => reportMutation.mutate(selected.id)}
                  >
                    <FilePdf size={15} aria-hidden="true" />
                    Download shortlist PDF
                  </Button>
                  <p className="mt-1.5 text-muted-fg">
                    Released shortlisted candidates for this role.
                  </p>
                </div>

                {(selected.status === "PENDING_REVIEW" ||
                  STATUS_ACTIONS.some((a) => a.from.includes(selected.status))) && (
                  <div className="border-t border-border pt-4">
                    <Field
                      label="Moderation notes"
                      htmlFor="admin-job-notes"
                      hint="Sent to the organization with the decision."
                    >
                      <TextArea
                        id="admin-job-notes"
                        rows={3}
                        placeholder="Optional approval or revision feedback…"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </Field>
                  </div>
                )}
              </div>

              {selected.status === "PENDING_REVIEW" && (
                <div className="flex gap-2 border-t border-border p-4">
                  <Button
                    type="button"
                    variant="danger"
                    className="flex-1"
                    loading={moderateMutation.isPending}
                    onClick={() =>
                      moderateMutation.mutate({
                        jobId: selected.id,
                        decision: "REJECTED",
                      })
                    }
                  >
                    Reject
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    loading={moderateMutation.isPending}
                    onClick={() =>
                      moderateMutation.mutate({
                        jobId: selected.id,
                        decision: "PUBLISHED",
                      })
                    }
                  >
                    Approve &amp; Publish
                  </Button>
                </div>
              )}

              {selected.status !== "PENDING_REVIEW" &&
                STATUS_ACTIONS.some((a) => a.from.includes(selected.status)) && (
                  <div className="flex flex-wrap gap-2 border-t border-border p-4">
                    {STATUS_ACTIONS.filter((a) =>
                      a.from.includes(selected.status),
                    ).map((a) => (
                      <Button
                        key={a.status}
                        type="button"
                        variant={a.variant}
                        className="flex-1"
                        loading={
                          statusMutation.isPending &&
                          statusMutation.variables?.status === a.status
                        }
                        disabled={statusMutation.isPending}
                        onClick={() =>
                          a.status === "CLOSED"
                            ? setConfirmClose(true)
                            : statusMutation.mutate({
                                jobId: selected.id,
                                status: a.status,
                              })
                        }
                      >
                        {a.label}
                      </Button>
                    ))}
                  </div>
                )}
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmClose}
        onOpenChange={setConfirmClose}
        destructive
        title="Close this vacancy?"
        description="Open applications for this role will be closed and candidates notified."
        confirmLabel="Close vacancy"
        loading={statusMutation.isPending}
        onConfirm={() => {
          if (selected) {
            statusMutation.mutate({ jobId: selected.id, status: "CLOSED" });
          }
        }}
      />
    </div>
  );
}
