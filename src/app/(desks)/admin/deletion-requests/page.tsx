"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field, TextArea } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  listDeletionRequests,
  reviewDeletionRequest,
  type AdminDeletionRequest,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

type Decision = "APPROVED" | "REJECTED" | "COMPLETED";

const DECISION_COPY: Record<Decision, { title: string; description: string; confirm: string }> = {
  APPROVED: {
    title: "Approve deletion request",
    description: "Marks the request as approved. The account stays intact until you complete it.",
    confirm: "Approve",
  },
  REJECTED: {
    title: "Reject deletion request",
    description: "Closes the request without deleting anything. This cannot be undone.",
    confirm: "Reject",
  },
  COMPLETED: {
    title: "Complete deletion",
    description:
      "Disables the account, anonymizes the email, clears the phone number, and revokes all sessions. This cannot be undone.",
    confirm: "Complete deletion",
  },
};

function requesterLabel(r: AdminDeletionRequest) {
  return r.user?.candidateProfile?.fullName ?? r.user?.email ?? "Unknown user";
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

  const mutation = useMutation({
    mutationFn: ({
      request,
      decision,
    }: {
      request: AdminDeletionRequest;
      decision: Decision;
    }) => reviewDeletionRequest(request.id, decision, notes.trim() || undefined),
    onSuccess: (_, vars) => {
      setTarget(null);
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin", "deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "candidates"] });
      toast.success(`Request ${vars.decision.toLowerCase()}.`);
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not process request.");
    },
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;

  function open(request: AdminDeletionRequest, decision: Decision) {
    setNotes("");
    setTarget({ request, decision });
  }

  function actions(r: AdminDeletionRequest) {
    if (r.status === "PENDING") {
      return (
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => open(r, "APPROVED")}>
            Approve
          </Button>
          <Button type="button" size="sm" variant="danger" onClick={() => open(r, "REJECTED")}>
            Reject
          </Button>
        </div>
      );
    }
    if (r.status === "APPROVED") {
      return (
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="primary" onClick={() => open(r, "COMPLETED")}>
            Complete deletion
          </Button>
          <Button type="button" size="sm" variant="danger" onClick={() => open(r, "REJECTED")}>
            Reject
          </Button>
        </div>
      );
    }
    return <span className="text-xs text-muted-fg">Finalized</span>;
  }

  const copy = target ? DECISION_COPY[target.decision] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Deletion Requests
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Review account deletion requests. Approve first, then complete to anonymize and disable the account.
        </p>
      </div>

      <Tabs
        value={status}
        onValueChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="ALL">All</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-6">
          {query.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : query.isError ? (
            <ErrorPanel
              message="Could not load deletion requests."
              onRetry={() => query.refetch()}
            />
          ) : rows.length === 0 ? (
            <EmptyPanel
              title="No deletion requests"
              body="No requests match this status."
            />
          ) : (
            <>
              <DataTable
                caption="Account deletion requests"
                rows={rows}
                rowKey={(r) => r.id}
                columns={[
                  {
                    key: "user",
                    header: "Requester",
                    render: (r) => (
                      <div>
                        <p className="font-semibold text-text">{requesterLabel(r)}</p>
                        <p className="text-xs text-muted-fg">
                          {r.user?.email ?? ""}
                          {r.user?.role ? ` · ${r.user.role.replace(/_/g, " ").toLowerCase()}` : ""}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "reason",
                    header: "Reason",
                    render: (r) => (
                      <div className="max-w-xs text-xs text-text-secondary">
                        <p className="whitespace-pre-line">{r.reason || "—"}</p>
                        {r.reviewNotes && (
                          <p className="mt-1 text-muted-fg">Review: {r.reviewNotes}</p>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (r) => <StatusBadge status={r.status} />,
                  },
                  {
                    key: "date",
                    header: "Requested",
                    render: (r) => (
                      <time data-visual-mask className="text-xs text-muted-fg tabular-nums">
                        {formatDateTime(r.createdAt)}
                      </time>
                    ),
                  },
                  {
                    key: "action",
                    header: "Action",
                    align: "right",
                    render: actions,
                  },
                ]}
                mobileCard={(r) => (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-text">{requesterLabel(r)}</p>
                        <p className="text-xs text-muted-fg">{r.user?.email}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.reason && (
                      <p className="text-xs text-text-secondary">{r.reason}</p>
                    )}
                    <div className="border-t border-border pt-2.5">{actions(r)}</div>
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

      <Dialog open={Boolean(target)} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent className="max-w-md">
          {target && copy && (
            <>
              <DialogHeader
                title={copy.title}
                description={`${copy.description} Requester: ${requesterLabel(target.request)}.`}
              />
              <div className="mt-4">
                <Field label="Review notes" htmlFor="deletion-notes" hint="Recorded in the audit log.">
                  <TextArea
                    id="deletion-notes"
                    rows={3}
                    maxLength={2000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </Field>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={mutation.isPending}
                  onClick={() => setTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant={target.decision === "APPROVED" ? "primary" : "danger"}
                  loading={mutation.isPending}
                  onClick={() => mutation.mutate(target)}
                >
                  {copy.confirm}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
