"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { PageHeader, Panel } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminCandidates, type AdminCandidateDto } from "@/lib/api/admin";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { formatShortDate } from "@/lib/jobs-format";
import { departmentLabel, noticeLabel, yearsLabel } from "@/lib/labels";
import { useDebounced } from "@/lib/use-debounced";

const PAGE_LIMIT = 20;
const NO_FILTERS = {
  q: "",
  departmentId: "",
  locationId: "",
  experienceMin: "",
  experienceMax: "",
};

function Badges({ c }: { c: AdminCandidateDto }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <StatusBadge status={c.user?.status ?? "ACTIVE"} />
      {c.profileVerifiedAt && <StatusBadge status="VERIFIED" label="Profile checked" />}
      {c.duplicateHints?.hasDuplicatePhone && (
        <StatusBadge status="PENDING" label="Phone used twice" />
      )}
    </div>
  );
}

export default function AdminCandidatesPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const settled = useDebounced(filters);

  const taxonomies = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  }).data;

  const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT) });
  for (const [key, value] of Object.entries(settled)) if (value.trim()) qs.set(key, value.trim());

  const query = useQuery({
    queryKey: ["admin", "candidates", qs.toString()],
    queryFn: ({ signal }) => listAdminCandidates(qs.toString(), signal),
    placeholderData: keepPreviousData,
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const filtered = Object.values(filters).some(Boolean);

  function set(key: keyof typeof NO_FILTERS, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Candidates" description="Everyone who has made a job seeker account." />

      <Panel>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1.3fr_1.3fr_1fr_1fr]">
          <Field
            label="Search candidates"
            htmlFor="cand-search"
            className="sm:col-span-2 xl:col-span-1"
          >
            <TextInput
              id="cand-search"
              type="search"
              placeholder="Name or job title"
              value={filters.q}
              onChange={(e) => set("q", e.target.value)}
            />
          </Field>
          <Field label="Department" htmlFor="cand-dept">
            <Select
              id="cand-dept"
              value={filters.departmentId}
              onChange={(e) => set("departmentId", e.target.value)}
            >
              <option value="">All departments</option>
              {taxonomies?.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Wants to work in" htmlFor="cand-loc">
            <Select
              id="cand-loc"
              value={filters.locationId}
              onChange={(e) => set("locationId", e.target.value)}
            >
              <option value="">All estates</option>
              {taxonomies?.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Years from" htmlFor="cand-exp-min">
            <TextInput
              id="cand-exp-min"
              type="number"
              min={0}
              value={filters.experienceMin}
              onChange={(e) => set("experienceMin", e.target.value)}
            />
          </Field>
          <Field label="Years to" htmlFor="cand-exp-max">
            <TextInput
              id="cand-exp-max"
              type="number"
              min={0}
              value={filters.experienceMax}
              onChange={(e) => set("experienceMax", e.target.value)}
            />
          </Field>
        </div>
        {filtered && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-5"
            onClick={() => {
              setFilters(NO_FILTERS);
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        )}
      </Panel>

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load candidates"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel title="Nobody matches" body="Try another name or fewer filters." />
      ) : (
        <>
          <DataTable
            caption="Candidates"
            rows={rows}
            rowKey={(c) => c.id}
            columns={[
              {
                key: "name",
                header: "Candidate",
                render: (c) => (
                  <>
                    <Link
                      href={`/admin/candidates/${c.id}`}
                      className="text-base font-bold underline-offset-4 hover:underline"
                    >
                      {c.fullName}
                    </Link>
                    <p className="text-muted-fg">
                      {[c.designation, c.currentCity].filter(Boolean).join(", ")}
                    </p>
                  </>
                ),
              },
              {
                key: "contact",
                header: "Contact",
                render: (c) => (
                  <>
                    <p className="whitespace-nowrap">{c.user?.email}</p>
                    <p className="text-muted-fg tabular-nums">{c.user?.phone ?? "No phone"}</p>
                  </>
                ),
              },
              {
                key: "dept",
                header: "Department",
                render: (c) => departmentLabel(c.department?.name) ?? "Not given",
              },
              {
                key: "exp",
                header: "Experience",
                className: "whitespace-nowrap",
                render: (c) => yearsLabel(c.totalExperienceYears) ?? "Not given",
              },
              {
                key: "notice",
                header: "Notice",
                className: "whitespace-nowrap",
                render: (c) => noticeLabel(c.noticePeriodDays) ?? "Not given",
              },
              {
                key: "joined",
                header: "Joined",
                className: "whitespace-nowrap",
                render: (c) => <span data-visual-mask>{formatShortDate(c.createdAt)}</span>,
              },
              { key: "status", header: "Account", render: (c) => <Badges c={c} /> },
            ]}
            mobileCard={(c) => (
              <div className="space-y-3">
                <div>
                  <Link
                    href={`/admin/candidates/${c.id}`}
                    className="text-lg font-bold underline-offset-4 hover:underline"
                  >
                    {c.fullName}
                  </Link>
                  <p className="text-sm text-text-secondary">
                    {[c.designation, yearsLabel(c.totalExperienceYears), c.currentCity]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-sm break-all text-muted-fg">{c.user?.email}</p>
                  {c.user?.phone && <p className="text-sm text-muted-fg">{c.user.phone}</p>}
                </div>
                <Badges c={c} />
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
