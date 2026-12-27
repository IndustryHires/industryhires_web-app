"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { FilterPills, PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import {
  listDeletionRequests,
  reviewDeletionRequest,
  type AdminDeletionRequest,
} from "@/lib/api/admin";
import { errorText } from "@/lib/api/client";
import { formatDateTime } from "@/lib/jobs-format";
import { accountRoleLabel } from "@/lib/labels";

const PAGE_LIMIT = 20;
const VIEWS = [
  { value: "PENDING", label: "Waiting for review" },
  { value: "APPROVED", label: "Approved, not deleted yet" },
  { value: "COMPLETED", label: "Deleted" },
  { value: "REJECTED", label: "Refused" },
  { value: "ALL", label: "All" },
];

type Decision = "APPROVED" | "REJECTED" | "COMPLETED";

const DECISIONS: Record<
  Decision,
  { title: string; description: string; confirm: string; done: string }
> = {
  APPROVED: {
    title: "Approve this request?",
    description: "Nothing is deleted yet. You delete the account in the next step.",
    confirm: "Approve",
    done: "Request approved.",
  },
  REJECTED: {
    title: "Refuse this request?",
    description: "The account stays as it is. You cannot change this answer later.",
    confirm: "Refuse",
    done: "Request refused.",
  },
  COMPLETED: {
    title: "Delete this account?",
    description:
      "This removes the email and phone number, signs the person out and closes the account. You cannot undo it.",
    confirm: "Delete account",
    done: "Account deleted.",
  },
};

const STATUS_WORDS: Record<string, string> = { COMPLETED: "Deleted", REJECTED: "Refused" };

function nameOf(r: AdminDeletionRequest) {
  return r.user?.candidateProfile?.fullName ?? r.user?.email ?? "Unknown account";
}

export default function AdminDeletionRequestsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("PENDING");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<{
    request: AdminDeletionRequest;
    decision: Decision;
  } | null>(null);
  const [notes, setNotes] = useState("");

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (status !== "ALL") qs.set("status", status);

  const query = useQuery({
    queryKey: ["admin", "deletion-requests", status, page],
    queryFn: ({ signal }) => listDeletionRequests(qs.toString(), signal),
  });

  const decide = useMutation({
    mutationFn: ({ request, decision }: { request: AdminDeletionRequest; decision: Decision }) =>
      reviewDeletionRequest(request.id, decision, notes.trim() || undefined),
    onSuccess: (_, { decision }) => {
      setTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "candidates"] });
      toast.success(DECISIONS[decision].done);
    },
    onError: (err) => toast.error(errorText(err, "Could not save your answer.")),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;

  function ask(request: AdminDeletionRequest, decision: Decision) {
    setNotes("");
    setTarget({ request, decision });
  }

  function person(r: AdminDeletionRequest) {
    const profile = r.user?.candidateProfile;
    return (
      <>
        {profile ? (
          <Link
            href={`/admin/candidates/${profile.id}`}
            className="text-base font-bold underline-offset-4 hover:underline"
          >
            {profile.fullName}
          </Link>
        ) : (
          <p className="text-base font-bold break-all">{nameOf(r)}</p>
        )}
        {profile && <p className="break-all text-muted-fg">{r.user?.email}</p>}
        <p className="text-muted-fg">{accountRoleLabel(r.user?.role)}</p>
      </>
    );
  }

  function answer(r: AdminDeletionRequest) {
    return (
      <div className="space-y-1">
        <StatusBadge status={r.status} label={STATUS_WORDS[r.status]} />
        {r.processedAt && (
          <p data-visual-mask className="text-muted-fg">
            {formatDateTime(r.processedAt)}
          </p>
        )}
        {r.reviewNotes && <p className="whitespace-pre-line">{r.reviewNotes}</p>}
      </div>
    );
  }

  function actions(r: AdminDeletionRequest) {
    if (r.status !== "PENDING" && r.status !== "APPROVED") return null;
    return (
      <div className="flex flex-wrap gap-2 lg:justify-end">
        {r.status === "PENDING" ? (
          <Button type="button" size="sm" onClick={() => ask(r, "APPROVED")}>
            Approve
          </Button>
        ) : (
          <Button type="button" size="sm" variant="danger" onClick={() => ask(r, "COMPLETED")}>
            Delete account
          </Button>
        )}
        <Button type="button" size="sm" variant="secondary" onClick={() => ask(r, "REJECTED")}>
          Refuse
        </Button>
      </div>
    );
  }

  const copy = target && DECISIONS[target.decision];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Account deletion"
        description="People who asked us to delete their account. Approve the request first, then delete."
      />

      <FilterPills
        label="Show requests"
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
          title="Could not load requests"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title={status === "PENDING" ? "No requests waiting" : "No requests here"}
          body={status === "PENDING" ? "Every request has been answered." : "Try another choice."}
        />
      ) : (
        <>
          <DataTable
            caption="Account deletion requests"
            rows={rows}
            rowKey={(r) => r.id}
            columns={[
              { key: "user", header: "Account", render: person },
              {
                key: "reason",
                header: "Their reason",
                className: "max-w-80",
                render: (r) => (
                  <p className="whitespace-pre-line">{r.reason || "They did not give one."}</p>
                ),
              },
              {
                key: "date",
                header: "Asked on",
                className: "whitespace-nowrap",
                render: (r) => <span data-visual-mask>{formatDateTime(r.createdAt)}</span>,
              },
              { key: "status", header: "Our answer", className: "max-w-72", render: answer },
              { key: "action", header: "Actions", align: "right", render: actions },
            ]}
            mobileCard={(r) => (
              <div className="space-y-3 text-sm">
                <div>{person(r)}</div>
                <p className="whitespace-pre-line">{r.reason || "They did not give a reason."}</p>
                <p data-visual-mask className="text-muted-fg">
                  Asked {formatDateTime(r.createdAt)}
                </p>
                {answer(r)}
                {actions(r)}
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}

      {target && copy && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setTarget(null)}
          destructive={target.decision === "COMPLETED"}
          title={copy.title}
          description={`${nameOf(target.request)}. ${copy.description}`}
          confirmLabel={copy.confirm}
          loading={decide.isPending}
          onConfirm={() => decide.mutate(target)}
        >
          <Field
            label="Review notes"
            htmlFor="deletion-notes"
            hint="Kept in the audit log for our team."
          >
            <TextArea
              id="deletion-notes"
              rows={3}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </ConfirmDialog>
      )}
    </div>
  );
}
