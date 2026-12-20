"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminAuditLogs, type AuditLogDto } from "@/lib/api/admin";
import { formatDateTime } from "@/lib/jobs-format";
import { auditActionLabel, entityTypeLabel } from "@/lib/labels";

const PAGE_LIMIT = 25;
const ACTIONS = [
  "ACCOUNT_DELETION_REQUESTED",
  "ACCOUNT_DELETION_APPROVED",
  "ACCOUNT_DELETION_REJECTED",
  "ACCOUNT_DELETION_COMPLETED",
  "APPLICATION_SCREENED",
  "APPLICATION_RELEASED",
  "CANDIDATE_PROFILE_VERIFIED",
  "CANDIDATE_PROFILE_UNVERIFIED",
  "CANDIDATE_DEACTIVATED",
  "CANDIDATE_REACTIVATED",
  "CONSENT_WITHDRAWN",
  "JOB_MODERATED",
  "JOB_STATUS_CHANGED",
  "ORG_VERIFICATION_DOC_VIEWED",
  "ORG_VERIFICATION_UPDATED",
  "RESUME_DOWNLOAD_URL_ISSUED",
  "RESUME_FORCE_APPROVED",
  "SHORTLIST_REPORT_EXPORTED",
];
const ENTITY_TYPES = [
  "AccountDeletionRequest",
  "Application",
  "CandidateProfile",
  "Job",
  "Organization",
  "Resume",
];

/** Records that have their own page. */
const PAGES: Record<string, string> = {
  Application: "/admin/screening/",
  CandidateProfile: "/admin/candidates/",
};

function Subject({ log }: { log: AuditLogDto }) {
  const code = <span data-visual-mask>{log.entityId.slice(0, 8)}</span>;
  return (
    <>
      <p>{entityTypeLabel(log.entityType)}</p>
      <p className="text-muted-fg">
        {PAGES[log.entityType] ? (
          <Link href={PAGES[log.entityType] + log.entityId} className="link">
            {code}
          </Link>
        ) : (
          code
        )}
      </p>
    </>
  );
}

function Details({ log }: { log: AuditLogDto }) {
  const entries = Object.entries(log.metadata ?? {}).filter(([, v]) => v !== null && v !== "");
  if (entries.length === 0) return <span className="text-muted-fg">None</span>;
  return (
    <dl className="space-y-0.5">
      {entries.map(([key, value]) => (
        <div key={key} className="break-words">
          <dt className="inline text-muted-fg">
            {key
              .replace(/([A-Z])/g, " $1")
              .replace(/_/g, " ")
              .toLowerCase()}
            :{" "}
          </dt>
          <dd className="inline [overflow-wrap:anywhere]">
            {typeof value === "object" ? JSON.stringify(value) : String(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Action({ log }: { log: AuditLogDto }) {
  return (
    <>
      <p className="text-base font-bold">{auditActionLabel(log.action)}</p>
      <p className="text-muted-fg [overflow-wrap:anywhere]">{log.action}</p>
    </>
  );
}

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (action) qs.set("action", action);
  if (entityType) qs.set("entityType", entityType);

  const query = useQuery({
    queryKey: ["admin", "audit-logs", qs.toString()],
    queryFn: ({ signal }) => listAdminAuditLogs(qs.toString(), signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Audit logs"
        description="A record of every important action, so we can always say who did what."
      />

      <div className="grid gap-4 sm:max-w-2xl sm:grid-cols-2">
        <Field label="Action" htmlFor="audit-action">
          <Select
            id="audit-action"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All actions</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {auditActionLabel(a)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Record" htmlFor="audit-entity">
          <Select
            id="audit-entity"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All records</option>
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {entityTypeLabel(t)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load the audit log"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="Nothing recorded"
          body={action || entityType ? "Try another choice." : "Actions will appear here."}
        />
      ) : (
        <>
          <DataTable
            caption="Audit log"
            rows={rows}
            rowKey={(l) => l.id}
            columns={[
              { key: "action", header: "Action", render: (l) => <Action log={l} /> },
              { key: "entity", header: "Record", render: (l) => <Subject log={l} /> },
              {
                key: "actor",
                header: "Account",
                render: (l) => (
                  <span data-visual-mask>{l.actorId ? l.actorId.slice(0, 8) : "System"}</span>
                ),
              },
              {
                key: "details",
                header: "Details",
                className: "max-w-96",
                render: (l) => <Details log={l} />,
              },
              {
                key: "time",
                header: "When",
                className: "whitespace-nowrap",
                render: (l) => <span data-visual-mask>{formatDateTime(l.createdAt)}</span>,
              },
            ]}
            mobileCard={(l) => (
              <div className="space-y-3 text-sm">
                <div>
                  <Action log={l} />
                </div>
                <div>
                  <Subject log={l} />
                </div>
                <Details log={l} />
                <p data-visual-mask className="text-muted-fg">
                  {formatDateTime(l.createdAt)} by {l.actorId ? l.actorId.slice(0, 8) : "System"}
                </p>
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
