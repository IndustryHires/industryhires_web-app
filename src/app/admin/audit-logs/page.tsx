"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, TextInput } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminAuditLogs } from "@/lib/api/admin";
import { formatDateTime } from "@/lib/jobs-format";

const PAGE_LIMIT = 25;

// Suggestions only; the API accepts any exact string.
const AUDIT_ACTIONS = [
  "APPLICATION_RELEASED",
  "CANDIDATE_PROFILE_VERIFIED",
  "CANDIDATE_PROFILE_UNVERIFIED",
  "CANDIDATE_DEACTIVATED",
  "CANDIDATE_REACTIVATED",
  "ACCOUNT_DELETION_APPROVED",
  "ACCOUNT_DELETION_REJECTED",
  "ACCOUNT_DELETION_COMPLETED",
  "SHORTLIST_REPORT_EXPORTED",
  "RESUME_DOWNLOAD_URL_ISSUED",
  "JOB_MODERATED",
  "JOB_STATUS_CHANGED",
  "ORG_VERIFICATION_UPDATED",
  "ORG_VERIFICATION_DOC_VIEWED",
  "APPLICATION_SCREENED",
  "ACCOUNT_DELETION_REQUESTED",
  "RESUME_FORCE_APPROVED",
  "CONSENT_WITHDRAWN",
];
const AUDIT_ENTITY_TYPES = [
  "CandidateProfile",
  "Job",
  "Organization",
  "Application",
  "Resume",
  "AccountDeletionRequest",
];

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [actionInput, setActionInput] = useState("");
  const [entityInput, setEntityInput] = useState("");
  const [filters, setFilters] = useState({ action: "", entityType: "" });

  useEffect(() => {
    const t = setTimeout(() => {
      setFilters({ action: actionInput.trim(), entityType: entityInput.trim() });
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [actionInput, entityInput]);

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (filters.action) qs.set("action", filters.action);
  if (filters.entityType) qs.set("entityType", filters.entityType);
  const qsString = qs.toString();

  const query = useQuery({
    queryKey: ["admin", "audit-logs", qsString],
    queryFn: ({ signal }) => listAdminAuditLogs(qsString, signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Audit Logs
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Immutable security and operations log for verifications, job moderations, candidate releases, and resume downloads.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field
          label="Action"
          htmlFor="audit-filter-action"
          hint="Exact match, e.g. CANDIDATE_DEACTIVATED"
        >
          <TextInput
            id="audit-filter-action"
            list="audit-action-options"
            maxLength={80}
            placeholder="APPLICATION_RELEASED"
            value={actionInput}
            onChange={(e) => setActionInput(e.target.value)}
          />
          <datalist id="audit-action-options">
            {AUDIT_ACTIONS.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </Field>
        <Field label="Entity type" htmlFor="audit-filter-entity" hint="Exact match">
          <TextInput
            id="audit-filter-entity"
            list="audit-entity-options"
            maxLength={80}
            placeholder="CandidateProfile"
            value={entityInput}
            onChange={(e) => setEntityInput(e.target.value)}
          />
          <datalist id="audit-entity-options">
            {AUDIT_ENTITY_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
        <div className="flex items-start pt-6">
          <Button
            type="button"
            variant="ghost"
            disabled={!actionInput && !entityInput}
            onClick={() => {
              setActionInput("");
              setEntityInput("");
            }}
          >
            Clear filters
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          message="Could not load audit logs."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="No audit events yet"
          body="Administrative actions and authorized file downloads will be recorded here."
        />
      ) : (
        <>
          <DataTable
            caption="Platform audit logs"
            rows={rows}
            rowKey={(l) => l.id}
            columns={[
              {
                key: "time",
                header: "Timestamp",
                render: (l) => (
                  <time
                    data-visual-mask
                    className="whitespace-nowrap text-xs text-muted-fg tabular-nums"
                  >
                    {formatDateTime(l.createdAt)}
                  </time>
                ),
              },
              {
                key: "action",
                header: "Action",
                render: (l) => (
                  <span className="inline-block rounded border border-border bg-subtle px-2 py-0.5 font-mono-code text-[11px] font-medium text-text">
                    {l.action}
                  </span>
                ),
              },
              {
                key: "actor",
                header: "Actor",
                render: (l) => (
                  <span
                    data-visual-mask
                    className="font-mono-code text-xs text-muted-fg"
                  >
                    {l.actorId ? l.actorId.slice(0, 8) : "System"}
                  </span>
                ),
              },
              {
                key: "entity",
                header: "Entity",
                render: (l) => (
                  <span className="text-xs text-text-secondary">
                    {l.entityType}{" "}
                    <span data-visual-mask className="font-mono-code text-muted-fg">
                      {l.entityId.slice(0, 8)}
                    </span>
                  </span>
                ),
              },
              {
                key: "meta",
                header: "Metadata",
                render: (l) => (
                  <code className="block max-w-md truncate font-mono-code text-[11px] text-muted-fg">
                    {l.metadata ? JSON.stringify(l.metadata) : "—"}
                  </code>
                ),
              },
            ]}
            mobileCard={(l) => (
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded border border-border bg-subtle px-2 py-0.5 font-mono-code text-[11px] font-medium text-text">
                    {l.action}
                  </span>
                  <time data-visual-mask className="text-muted-fg tabular-nums">
                    {formatDateTime(l.createdAt)}
                  </time>
                </div>
                <p className="text-text-secondary">
                  {l.entityType} ·{" "}
                  <span data-visual-mask className="font-mono-code">
                    {l.entityId.slice(0, 8)}
                  </span>
                  {" · by "}
                  <span data-visual-mask className="font-mono-code">
                    {l.actorId ? l.actorId.slice(0, 8) : "System"}
                  </span>
                </p>
                {l.metadata && (
                  <code className="block break-all rounded bg-canvas p-2 font-mono-code text-[11px] text-muted-fg">
                    {JSON.stringify(l.metadata)}
                  </code>
                )}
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
    </div>
  );
}
