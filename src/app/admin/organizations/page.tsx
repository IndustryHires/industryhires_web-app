"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DownloadSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextArea } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getOrgVerificationDocUrl,
  listAdminOrganizations,
  setOrgVerification,
  type AdminOrganization,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

export default function AdminOrganizationsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminOrganization | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (statusFilter !== "ALL") qs.set("verificationStatus", statusFilter);
  if (typeFilter !== "ALL") qs.set("type", typeFilter);

  const orgsQuery = useQuery({
    queryKey: ["admin", "orgs", statusFilter, typeFilter, page],
    queryFn: ({ signal }) => listAdminOrganizations(qs.toString(), signal),
  });

  const decisionMutation = useMutation({
    mutationFn: ({
      orgId,
      status,
    }: {
      orgId: string;
      status: "VERIFIED" | "REJECTED";
    }) => setOrgVerification(orgId, status, reviewNotes.trim() || undefined),
    onSuccess: (_, vars) => {
      setSelected(null);
      setReviewNotes("");
      queryClient.invalidateQueries({ queryKey: ["admin", "orgs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast.success(
        vars.status === "VERIFIED"
          ? "Organization verified."
          : "Organization verification rejected.",
      );
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Action failed.");
    },
  });

  async function handleOpenDoc(orgId: string, documentKey: string) {
    try {
      const { url } = await getOrgVerificationDocUrl(orgId, documentKey);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not open verification document.",
      );
    }
  }

  const rows = orgsQuery.data?.data ?? [];
  const total = orgsQuery.data?.meta?.total ?? rows.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Organizations
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Verify employer and agency identities, inspect uploaded documents, and record audit notes.
        </p>
      </div>

      <div className="max-w-[12rem]">
        <Field label="Organization type" htmlFor="admin-org-type">
          <Select
            id="admin-org-type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All types</option>
            <option value="COMPANY">Companies</option>
            <option value="AGENCY">Agencies</option>
          </Select>
        </Field>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="UNVERIFIED">Unverified</TabsTrigger>
          <TabsTrigger value="VERIFIED">Verified</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="ALL">All</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6">
      {orgsQuery.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : orgsQuery.isError ? (
        <ErrorPanel
          message="Could not load organizations."
          onRetry={() => orgsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="No organizations in this view"
          body="Switch tabs to inspect organizations in other verification states."
        />
      ) : (
        <>
          <DataTable
            caption="Admin organizations list"
            rows={rows}
            rowKey={(o) => o.id}
            columns={[
              {
                key: "name",
                header: "Organization",
                render: (o) => (
                  <div>
                    <p className="font-semibold text-text">{o.name}</p>
                    <p className="text-xs text-muted-fg">
                      {o.industrialArea?.name ?? "Belt not set"}
                      {o.industry?.name ? ` · ${o.industry.name}` : ""}
                    </p>
                  </div>
                ),
              },
              {
                key: "type",
                header: "Type",
                render: (o) => <StatusBadge status={o.type} />,
              },
              {
                key: "counts",
                header: "Team / Jobs",
                render: (o) => (
                  <span className="text-xs text-text-secondary tabular-nums">
                    {o._count?.members ?? 0} members · {o._count?.jobs ?? 0} jobs
                  </span>
                ),
              },
              {
                key: "status",
                header: "Verification",
                render: (o) => <StatusBadge status={o.verificationStatus} />,
              },
              {
                key: "action",
                header: "Review",
                align: "right",
                render: (o) => (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelected(o);
                      setReviewNotes("");
                    }}
                  >
                    Inspect
                  </Button>
                ),
              },
            ]}
            mobileCard={(o) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-text">{o.name}</p>
                    <p className="text-xs text-muted-fg">
                      {o.type} · {o.industrialArea?.name ?? "Gujarat"}
                    </p>
                  </div>
                  <StatusBadge status={o.verificationStatus} />
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span className="text-muted-fg tabular-nums">
                    {o._count?.members ?? 0} members · {o._count?.jobs ?? 0} jobs
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelected(o);
                      setReviewNotes("");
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

      {/* Inspection Modal (centered) */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="flex max-h-[90vh] max-w-xl flex-col overflow-hidden p-0">
          {selected && (
            <>
              <div className="border-b border-border px-6 pb-4 pt-6">
                <DialogHeader
                  title={selected.name}
                  description={`${selected.type} · ${selected.industrialArea?.name ?? "Gujarat"}`}
                />
              </div>

              <div className="max-h-[min(60vh,32rem)] space-y-5 overflow-y-auto px-6 py-5">
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.verificationStatus} />
                  <StatusBadge status={selected.type} />
                </div>

                {selected.contactPersonName && (
                  <div className="text-xs">
                    <p className="font-semibold text-text-secondary">Contact person</p>
                    <p className="mt-0.5 text-muted-fg">{selected.contactPersonName}</p>
                  </div>
                )}

                {selected.hrEmail && (
                  <div className="text-xs">
                    <p className="font-semibold text-text-secondary">HR email</p>
                    <a
                      href={`mailto:${selected.hrEmail}`}
                      className="mt-0.5 block text-accent hover:underline"
                    >
                      {selected.hrEmail}
                    </a>
                  </div>
                )}

                {selected.businessDetails && (
                  <div className="text-xs">
                    <p className="font-semibold text-text-secondary">Business details</p>
                    <p className="mt-0.5 whitespace-pre-line text-muted-fg">
                      {selected.businessDetails}
                    </p>
                  </div>
                )}

                {selected.address && (
                  <div className="text-xs">
                    <p className="font-semibold text-text-secondary">Address</p>
                    <p className="mt-0.5 text-muted-fg">{selected.address}</p>
                  </div>
                )}

                {selected.website && (
                  <div className="text-xs">
                    <p className="font-semibold text-text-secondary">Website</p>
                    <a
                      href={selected.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 block text-accent hover:underline"
                    >
                      {selected.website}
                    </a>
                  </div>
                )}

                <div className="border-t border-border pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
                    Verification Submissions
                  </h3>
                  {selected.verifications && selected.verifications.length > 0 ? (
                    <ul className="mt-3 space-y-3">
                      {selected.verifications.map((v) => (
                        <li
                          key={v.id}
                          className="rounded-lg border border-border bg-canvas p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <StatusBadge status={v.status} />
                            <time data-visual-mask className="text-muted-fg tabular-nums">
                              {formatDateTime(v.createdAt)}
                            </time>
                          </div>
                          {v.notes && (
                            <p className="mt-2 text-text-secondary">{v.notes}</p>
                          )}
                          {v.documentKey && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              className="mt-2.5"
                              onClick={() =>
                                handleOpenDoc(selected.id, v.documentKey!)
                              }
                            >
                              <DownloadSimple size={14} aria-hidden="true" />
                              Open verification document
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-muted-fg">
                      No verification documents submitted yet.
                    </p>
                  )}
                </div>

                <div className="border-t border-border pt-4">
                  <Field
                    label="Reviewer notes (logged in audit trail)"
                    htmlFor="admin-org-notes"
                  >
                    <TextArea
                      id="admin-org-notes"
                      rows={3}
                      placeholder="e.g., Verified GST certificate and plant unit address."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                    />
                  </Field>
                </div>
              </div>

              <DialogFooter className="mt-0 border-t border-border px-6 py-4 sm:justify-stretch">
                <Button
                  type="button"
                  variant="danger"
                  className="flex-1"
                  loading={decisionMutation.isPending}
                  onClick={() =>
                    decisionMutation.mutate({
                      orgId: selected.id,
                      status: "REJECTED",
                    })
                  }
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  loading={decisionMutation.isPending}
                  onClick={() =>
                    decisionMutation.mutate({
                      orgId: selected.id,
                      status: "VERIFIED",
                    })
                  }
                >
                  Approve &amp; Verify
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
