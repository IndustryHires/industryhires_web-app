"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextArea } from "@/components/ui/field";
import { Facts, FilterPills, PageHeader } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import {
  getOrgVerificationDocUrl,
  listAdminOrganizations,
  setOrgVerification,
  type AdminOrganization,
} from "@/lib/api/admin";
import { errorText } from "@/lib/api/client";
import { formatDateTime, formatShortDate } from "@/lib/jobs-format";
import { orgTypeLabel } from "@/lib/labels";

const PAGE_LIMIT = 20;
const VIEWS = [
  { value: "PENDING", label: "Waiting for review" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
  { value: "UNVERIFIED", label: "Nothing sent yet" },
  { value: "ALL", label: "All" },
];

function teamAndJobs(o: AdminOrganization) {
  const members = o._count?.members ?? 0;
  const jobs = o._count?.jobs ?? 0;
  return `${members} ${members === 1 ? "person" : "people"}, ${jobs} ${jobs === 1 ? "job" : "jobs"}`;
}

/** The API keeps requests and our answers in one list. Requests are the ones nobody reviewed. */
function sentOn(o: AdminOrganization) {
  return o.verifications?.find((v) => !v.reviewedAt)?.createdAt;
}

export default function AdminOrganizationsPage() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get("status") ?? "PENDING");
  const [type, setType] = useState(params.get("type") ?? "");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(params.get("open"));

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  if (status !== "ALL") qs.set("verificationStatus", status);
  if (type) qs.set("type", type);

  const query = useQuery({
    queryKey: ["admin", "orgs", status, type, page],
    queryFn: ({ signal }) => listAdminOrganizations(qs.toString(), signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const selected = rows.find((o) => o.id === openId);

  function inspectButton(o: AdminOrganization) {
    return (
      <Button type="button" size="sm" variant="secondary" onClick={() => setOpenId(o.id)}>
        Inspect<span className="sr-only"> {o.name}</span>
      </Button>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Organizations"
        description="Check that each company or agency is real before its jobs go live."
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <FilterPills
          label="Show organizations"
          options={VIEWS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <Select
          aria-label="Type of organization"
          className="w-full sm:w-64"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Companies and agencies</option>
          <option value="COMPANY">Companies</option>
          <option value="AGENCY">Agencies</option>
        </Select>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load organizations"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title={status === "PENDING" ? "Nothing to verify" : "No organizations here"}
          body={status === "PENDING" ? "Every request has been answered." : "Try another choice."}
        />
      ) : (
        <>
          <DataTable
            caption="Organizations"
            rows={rows}
            rowKey={(o) => o.id}
            columns={[
              {
                key: "name",
                header: "Organization",
                render: (o) => (
                  <>
                    <p className="text-base font-bold">{o.name}</p>
                    <p className="text-muted-fg">{orgTypeLabel(o.type)}</p>
                  </>
                ),
              },
              {
                key: "industry",
                header: "Industry",
                render: (o) => o.industry?.name ?? "Not given",
              },
              {
                key: "estate",
                header: "Estate",
                render: (o) => o.industrialArea?.name ?? "Not given",
              },
              {
                key: "counts",
                header: "Team and jobs",
                className: "whitespace-nowrap",
                render: teamAndJobs,
              },
              {
                key: "sent",
                header: "Request sent",
                className: "whitespace-nowrap",
                render: (o) => (
                  <span data-visual-mask>{sentOn(o) ? formatShortDate(sentOn(o)) : "Not yet"}</span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (o) => <StatusBadge status={o.verificationStatus} />,
              },
              { key: "action", header: "Actions", align: "right", render: inspectButton },
            ]}
            mobileCard={(o) => (
              <div className="space-y-3">
                <div>
                  <p className="text-lg font-bold">{o.name}</p>
                  <p className="text-sm text-text-secondary">
                    {[orgTypeLabel(o.type), o.industry?.name, o.industrialArea?.name]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-sm text-muted-fg">{teamAndJobs(o)}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <StatusBadge status={o.verificationStatus} />
                  {inspectButton(o)}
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
            <OrganizationReview key={selected.id} org={selected} onDone={() => setOpenId(null)} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function OrganizationReview({ org, onDone }: { org: AdminOrganization; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState("");

  const decide = useMutation({
    mutationFn: (status: "VERIFIED" | "REJECTED") =>
      setOrgVerification(org.id, status, notes.trim() || undefined),
    onSuccess: (_, status) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orgs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success(status === "VERIFIED" ? "Organization verified." : "Request rejected.");
      onDone();
    },
    onError: (err) => toast.error(errorText(err, "Could not save your decision.")),
  });

  async function openDocument(documentKey: string) {
    try {
      const { url } = await getOrgVerificationDocUrl(org.id, documentKey);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(errorText(err, "Could not open the document."));
    }
  }

  const verified = org.verificationStatus === "VERIFIED";
  const records = org.verifications ?? [];

  return (
    <>
      <SheetHeader title={org.name} description={orgTypeLabel(org.type) ?? undefined} />
      <div className="flex-1 space-y-7 overflow-y-auto px-5 pb-6">
        <StatusBadge status={org.verificationStatus} />

        <section>
          <h3 className="mb-3 text-lg font-bold">Requests and answers</h3>
          {records.length === 0 ? (
            <p className="text-text-secondary">Nothing sent yet.</p>
          ) : (
            <ul className="space-y-2">
              {records.map((v) => (
                <li key={v.id} className="well p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge
                      status={v.status}
                      label={v.status === "PENDING" ? "They sent" : undefined}
                    />
                    <p data-visual-mask className="text-sm text-muted-fg tabular-nums">
                      {formatDateTime(v.reviewedAt ?? v.createdAt)}
                    </p>
                  </div>
                  {v.notes && <p className="mt-2 whitespace-pre-line">{v.notes}</p>}
                  {v.documentKey && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="mt-3 bg-white"
                      onClick={() => openDocument(v.documentKey!)}
                    >
                      Open document
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="mb-3 text-lg font-bold">Details</h3>
          <Facts
            items={[
              { label: "Contact person", value: org.contactPersonName },
              {
                label: "HR email",
                value: org.hrEmail && (
                  <a href={`mailto:${org.hrEmail}`} className="link break-all">
                    {org.hrEmail}
                  </a>
                ),
              },
              { label: "Industry", value: org.industry?.name },
              { label: "Estate", value: org.industrialArea?.name },
              {
                label: "Website",
                value:
                  org.website && /^https?:\/\//i.test(org.website) ? (
                    <a
                      href={org.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link break-all"
                    >
                      {org.website}
                    </a>
                  ) : (
                    org.website
                  ),
              },
              { label: "Team and jobs", value: teamAndJobs(org) },
              { label: "Joined", value: org.createdAt && formatShortDate(org.createdAt) },
              { label: "Address", value: org.address, wide: true },
              { label: "Business details", value: org.businessDetails, wide: true },
              { label: "About", value: org.description, wide: true },
            ]}
          />
        </section>

        <Field
          label="Reviewer notes"
          htmlFor="admin-org-notes"
          hint={
            verified
              ? "Say why you are taking the verification away. The organization can read this."
              : "The organization can read this. If you reject, say what to send instead."
          }
        >
          <TextArea
            id="admin-org-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border p-5">
        {!verified && (
          <Button
            type="button"
            className="flex-1"
            disabled={decide.isPending}
            loading={decide.isPending && decide.variables === "VERIFIED"}
            onClick={() => decide.mutate("VERIFIED")}
          >
            Approve &amp; verify
          </Button>
        )}
        {org.verificationStatus !== "REJECTED" && (
          <Button
            type="button"
            variant="danger"
            className="flex-1"
            disabled={decide.isPending}
            loading={decide.isPending && decide.variables === "REJECTED"}
            onClick={() => decide.mutate("REJECTED")}
          >
            {verified ? "Take verification away" : "Reject"}
          </Button>
        )}
      </div>
    </>
  );
}
