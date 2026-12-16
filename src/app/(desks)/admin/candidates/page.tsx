"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminCandidates, type AdminCandidateDto } from "@/lib/api/admin";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { formatShortDate } from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

function DuplicatePhoneHint({ c }: { c: AdminCandidateDto }) {
  const n = c.duplicateHints?.samePhoneCandidateIds.length ?? 0;
  if (!c.duplicateHints?.hasDuplicatePhone) return null;
  return (
    <span
      title="Another candidate profile shares this phone number"
      className="inline-flex items-center gap-1 rounded-full border border-warn/30 bg-warn-soft px-2 py-0.5 text-[11px] font-semibold text-warn"
    >
      <WarningCircle size={12} weight="fill" aria-hidden="true" />
      Duplicate phone{n > 1 ? ` (${n})` : ""}
    </span>
  );
}

export default function AdminCandidatesPage() {
  const [qInput, setQInput] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [expMin, setExpMin] = useState("");
  const [expMax, setExpMax] = useState("");
  const [debouncedExp, setDebouncedExp] = useState({ min: "", max: "" });
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(qInput.trim());
      setDebouncedExp({ min: expMin.trim(), max: expMax.trim() });
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [qInput, expMin, expMax]);

  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });
  const taxonomies = taxQuery.data;

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (debouncedQ) qs.set("q", debouncedQ);
  if (departmentId) qs.set("departmentId", departmentId);
  if (locationId) qs.set("locationId", locationId);
  if (debouncedExp.min) qs.set("experienceMin", debouncedExp.min);
  if (debouncedExp.max) qs.set("experienceMax", debouncedExp.max);
  const qsString = qs.toString();

  const query = useQuery({
    queryKey: ["admin", "candidates", qsString],
    queryFn: ({ signal }) => listAdminCandidates(qsString, signal),
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const hasFilters = Boolean(
    qInput || departmentId || locationId || expMin || expMax,
  );

  function clearFilters() {
    setQInput("");
    setDepartmentId("");
    setLocationId("");
    setExpMin("");
    setExpMax("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Candidates Directory
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Admin-only searchable directory of registered industrial candidates.
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-surface p-4 shadow-card">
        <div className="relative max-w-md">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg"
            aria-hidden="true"
          />
          <label htmlFor="admin-cand-search" className="sr-only">
            Search candidates by name or designation
          </label>
          <TextInput
            id="admin-cand-search"
            type="search"
            placeholder="Search by candidate name or designation…"
            className="pl-9"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Department" htmlFor="admin-cand-dept">
            <Select
              id="admin-cand-dept"
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All departments</option>
              {taxonomies?.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Industrial area" htmlFor="admin-cand-loc">
            <Select
              id="admin-cand-loc"
              value={locationId}
              onChange={(e) => {
                setLocationId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All areas</option>
              {taxonomies?.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Min experience (yrs)" htmlFor="admin-cand-exp-min">
            <TextInput
              id="admin-cand-exp-min"
              type="number"
              min={0}
              value={expMin}
              onChange={(e) => setExpMin(e.target.value)}
            />
          </Field>
          <Field label="Max experience (yrs)" htmlFor="admin-cand-exp-max">
            <TextInput
              id="admin-cand-exp-max"
              type="number"
              min={0}
              value={expMax}
              onChange={(e) => setExpMax(e.target.value)}
            />
          </Field>
          <div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              disabled={!hasFilters}
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          </div>
        </div>
      </div>

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          message="Could not load candidate directory."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title="No matching candidates"
          body="Try different filters or a different name or designation search."
        />
      ) : (
        <>
          <DataTable
            caption="Registered candidates directory"
            rows={rows}
            rowKey={(c) => c.id}
            columns={[
              {
                key: "name",
                header: "Candidate",
                render: (c) => (
                  <div className="space-y-1">
                    <p className="font-semibold text-text">{c.fullName}</p>
                    <p className="text-xs text-muted-fg">
                      {c.user?.email ?? ""}
                      {c.user?.phone ? ` · ${c.user.phone}` : ""}
                    </p>
                    <DuplicatePhoneHint c={c} />
                  </div>
                ),
              },
              {
                key: "role",
                header: "Designation & City",
                render: (c) => (
                  <span className="text-xs text-text-secondary">
                    {c.designation ?? "—"}
                    {c.currentCity ? ` · ${c.currentCity}` : ""}
                    {c.department?.name ? ` · ${c.department.name}` : ""}
                  </span>
                ),
              },
              {
                key: "exp",
                header: "Experience",
                render: (c) => (
                  <span className="text-xs text-text-secondary tabular-nums">
                    {c.totalExperienceYears != null
                      ? `${c.totalExperienceYears} yrs`
                      : "—"}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Account",
                render: (c) => (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={c.user?.status ?? "ACTIVE"} />
                    {c.profileVerifiedAt && <StatusBadge status="VERIFIED" />}
                  </div>
                ),
              },
              {
                key: "joined",
                header: "Registered",
                render: (c) => (
                  <time data-visual-mask className="text-xs text-muted-fg tabular-nums">
                    {formatShortDate(c.createdAt)}
                  </time>
                ),
              },
              {
                key: "open",
                header: "Profile",
                align: "right",
                render: (c) => (
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/admin/candidates/${c.id}`}>View</Link>
                  </Button>
                ),
              },
            ]}
            mobileCard={(c) => (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-text">{c.fullName}</p>
                    <p className="text-xs text-muted-fg">{c.user?.email}</p>
                  </div>
                  <StatusBadge status={c.user?.status ?? "ACTIVE"} />
                </div>
                <p className="text-xs text-text-secondary">
                  {c.designation ?? "Designation N/A"} ·{" "}
                  {c.totalExperienceYears != null
                    ? `${c.totalExperienceYears} yrs exp`
                    : "Exp N/A"}
                </p>
                <DuplicatePhoneHint c={c} />
                <div className="flex justify-end border-t border-border pt-2.5">
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/admin/candidates/${c.id}`}>View</Link>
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
    </div>
  );
}
