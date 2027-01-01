"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { JobRecord } from "@/components/jobs/job-facts";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { FilterPills, Notice, PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { StatusBadge, statusLabel } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import {
  downloadShortlistReport,
  listAdminJobs,
  moderateJob,
  setAdminJobStatus,
  type AdminJobStatusAction,
} from "@/lib/api/admin";
import { errorText } from "@/lib/api/client";
import type { PublicJob } from "@/lib/api/types";
import { formatShortDate } from "@/lib/jobs-format";
import { departmentLabel, orgTypeLabel, payRange } from "@/lib/labels";
import { saveBlob } from "@/lib/save-blob";

const PAGE_LIMIT = 20;
const VIEWS = [
  { value: "PENDING_REVIEW", label: "Waiting for review" },
  { value: "PUBLISHED", label: "Live" },
  { value: "REJECTED", label: "Rejected" },
  { value: "PAUSED", label: "Paused" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CLOSED", label: "Closed" },
  { value: "DRAFT", label: "Drafts" },
  { value: "ALL", label: "All" },
];

/** What staff can do from each status. The API allows the same moves. */
const ACTIONS: {
  status: AdminJobStatusAction;
  label: string;
  from: string[];
  variant: "primary" | "secondary" | "danger";
}[] = [
  {
    status: "PUBLISHED",
    label: "Make live",
    from: ["PAUSED", "REJECTED", "EXPIRED", "CLOSED"],
    variant: "primary",
  },
  { status: "PAUSED", label: "Pause", from: ["PUBLISHED"], variant: "secondary" },
  {
    status: "CLOSED",
    label: "Close job",
    from: ["PENDING_REVIEW", "PUBLISHED", "PAUSED", "EXPIRED"],
    variant: "secondary",
  },
  { status: "REJECTED", label: "Reject", from: ["PUBLISHED", "PAUSED"], variant: "danger" },
];

export default function AdminJobsPage() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get("status") ?? "PENDING_REVIEW");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(params.get("open"));

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (status !== "ALL") qs.set("status", status);

  const query = useQuery({
    queryKey: ["admin", "jobs", status, page],
    queryFn: ({ signal }) => listAdminJobs(qs.toString(), signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const selected = rows.find((job) => job.id === openId);

  function inspectButton(job: PublicJob) {
    return (
      <Button type="button" size="sm" variant="secondary" onClick={() => setOpenId(job.id)}>
        Inspect<span className="sr-only"> {job.title}</span>
      </Button>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Jobs"
        description="Check that a job is clear and real before job seekers see it."
      />

      <FilterPills
        label="Show jobs"
        options={VIEWS}
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load jobs"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title={status === "PENDING_REVIEW" ? "Nothing to review" : "No jobs here"}
          body={
            status === "PENDING_REVIEW" ? "Every job has been answered." : "Try another choice."
          }
        />
      ) : (
        <>
          <DataTable
            caption="Jobs"
            rows={rows}
            rowKey={(job) => job.id}
            columns={[
              {
                key: "title",
                header: "Job",
                render: (job) => (
                  <>
                    <p className="text-base font-bold">{job.title}</p>
                    {job.department?.name && <p className="text-muted-fg">{departmentLabel(job.department.name)}</p>}
                  </>
                ),
              },
              {
                key: "org",
                header: "Employer",
                render: (job) => (
                  <>
                    <p>{job.organization?.name ?? "Not given"}</p>
                    <p className="text-muted-fg">{orgTypeLabel(job.organization?.type)}</p>
                  </>
                ),
              },
              {
                key: "estate",
                header: "Estate",
                render: (job) => job.location?.name ?? "Not given",
              },
              {
                key: "pay",
                header: "Pay",
                render: (job) => payRange(job.salaryMin, job.salaryMax) ?? "Not given",
              },
              {
                key: "closes",
                header: "Closes",
                className: "whitespace-nowrap",
                render: (job) => (job.closingDate ? formatShortDate(job.closingDate) : "Not set"),
              },
              {
                key: "status",
                header: "Status",
                render: (job) => <StatusBadge status={job.status} />,
              },
              { key: "action", header: "Actions", align: "right", render: inspectButton },
            ]}
            mobileCard={(job) => (
              <div className="space-y-3">
                <div>
                  <p className="text-lg font-bold">{job.title}</p>
                  <p className="text-sm text-text-secondary">
                    {[job.organization?.name, job.location?.name].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <StatusBadge status={job.status} />
                  {inspectButton(job)}
                </div>
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setOpenId(null)}>
        <SheetContent className="max-w-2xl">
          {selected && (
            <JobReview key={selected.id} job={selected} onDone={() => setOpenId(null)} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function JobReview({ job, onDone }: { job: PublicJob; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);

  function saved(message: string) {
    queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    toast.success(message);
    onDone();
  }

  const review = useMutation({
    mutationFn: (decision: "PUBLISHED" | "REJECTED") =>
      moderateJob(job.id, decision, notes.trim() || undefined),
    onSuccess: (_, decision) =>
      saved(decision === "PUBLISHED" ? "Job published live." : "Job rejected."),
    onError: (err) => toast.error(errorText(err, "Could not save your decision.")),
  });

  const change = useMutation({
    mutationFn: (status: AdminJobStatusAction) =>
      setAdminJobStatus(job.id, status, notes.trim() || undefined),
    onSuccess: (_, status) => saved(`Job is now: ${statusLabel(status).toLowerCase()}.`),
    onError: (err) => {
      setConfirmClose(false);
      toast.error(errorText(err, "Could not change the job."));
    },
  });

  const report = useMutation({
    mutationFn: async () => {
      const { blob, filename } = await downloadShortlistReport(job.id);
      saveBlob(blob, filename ?? `shortlist-report-${job.id}.pdf`);
    },
    onError: (err) => toast.error(errorText(err, "Could not download the report.")),
  });

  const busy = review.isPending || change.isPending;
  const reviewing = job.status === "PENDING_REVIEW";
  const actions = ACTIONS.filter((a) => a.from.includes(job.status));

  return (
    <>
      <SheetHeader title={job.title} description={job.organization?.name} />
      <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-6 [&_.panel]:rounded-none [&_.panel]:border-t [&_.panel]:border-border [&_.panel]:px-0">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <StatusBadge status={job.status} />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            loading={report.isPending}
            onClick={() => report.mutate()}
          >
            Download shortlist PDF
          </Button>
        </div>

        {job.organization?.type === "AGENCY" && !job.agencyMandateConfirmed && (
          <Notice tone="warn" title="Mandate not confirmed">
            This agency has not confirmed that its client asked it to hire.
          </Notice>
        )}
        {job.moderationNotes && (
          <Notice title="Last note we sent">
            <p className="whitespace-pre-line">{job.moderationNotes}</p>
          </Notice>
        )}

        <JobRecord job={job} />

        {actions.length > 0 && (
          <Field
            label="Moderation notes"
            htmlFor="admin-job-notes"
            hint="The employer can read this. If you reject the job, say what to change."
          >
            <TextArea
              id="admin-job-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        )}
      </div>

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border p-5">
          {reviewing && (
            <>
              <Button
                type="button"
                className="flex-1"
                disabled={busy}
                loading={review.isPending && review.variables === "PUBLISHED"}
                onClick={() => review.mutate("PUBLISHED")}
              >
                Approve &amp; publish
              </Button>
              <Button
                type="button"
                variant="danger"
                className="flex-1"
                disabled={busy}
                loading={review.isPending && review.variables === "REJECTED"}
                onClick={() => review.mutate("REJECTED")}
              >
                Reject
              </Button>
            </>
          )}
          {actions.map((a) => (
            <Button
              key={a.status}
              type="button"
              variant={reviewing ? "ghost" : a.variant}
              className={reviewing ? undefined : "flex-1"}
              disabled={busy}
              loading={change.isPending && change.variables === a.status}
              onClick={() =>
                a.status === "CLOSED" ? setConfirmClose(true) : change.mutate(a.status)
              }
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmClose}
        onOpenChange={setConfirmClose}
        destructive
        title="Close this job?"
        description="This ends every open application, and we email those candidates to tell them."
        confirmLabel="Close job"
        loading={change.isPending}
        onConfirm={() => change.mutate("CLOSED")}
      />
    </>
  );
}
