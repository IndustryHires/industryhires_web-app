"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { FilterPills, PageHeader, Panel } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { listAdminApplications, listAdminJobs } from "@/lib/api/admin";
import type { ApplicationDto } from "@/lib/api/applications";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { formatShortDate } from "@/lib/jobs-format";
import { noticeLabel, payRange, yearsLabel } from "@/lib/labels";
import { useDebounced } from "@/lib/use-debounced";

const PAGE_LIMIT = 20;

/** The API filters by one status at a time, so each view is one status. */
const VIEWS = {
  APPLIED: { label: "New", query: { status: "APPLIED" } },
  UNDER_SCREENING: { label: "Being screened", query: { status: "UNDER_SCREENING" } },
  ON_HOLD: { label: "On hold", query: { status: "ON_HOLD" } },
  TO_SEND: {
    label: "Shortlisted, not sent",
    query: { status: "SHORTLISTED", released: "false" },
  },
  SENT: { label: "Sent to employer", query: { released: "true" } },
  SHORTLISTED: { label: "All shortlisted", query: { status: "SHORTLISTED" } },
  NOT_SHORTLISTED: { label: "Not shortlisted", query: { status: "NOT_SHORTLISTED" } },
  ALL: { label: "All", query: {} },
} as const;
type View = keyof typeof VIEWS;
const VIEW_OPTIONS = (Object.keys(VIEWS) as View[]).map((value) => ({
  value,
  label: VIEWS[value].label,
}));

const NO_FILTERS = {
  jobId: "",
  departmentId: "",
  locationId: "",
  qualificationId: "",
  skillId: "",
  experienceMin: "",
  experienceMax: "",
  salaryMin: "",
  salaryMax: "",
  noticePeriodMax: "",
};
type Filters = typeof NO_FILTERS;

function wants(app: ApplicationDto) {
  return (
    payRange(app.candidate?.expectedSalaryMin, app.candidate?.expectedSalaryMax) ?? "Not given"
  );
}

export default function AdminScreeningQueuePage() {
  const params = useSearchParams();
  const asked = params.get("view");
  const [view, setView] = useState<View>(asked && asked in VIEWS ? (asked as View) : "APPLIED");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const settled = useDebounced(filters);

  const taxonomies = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  }).data;
  const jobs = useQuery({
    queryKey: ["admin", "jobs", "picker"],
    queryFn: ({ signal }) => listAdminJobs("page=1&limit=100", signal),
  }).data?.data;

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
    ...VIEWS[view].query,
  });
  for (const [key, value] of Object.entries(settled)) if (value) qs.set(key, value);

  const query = useQuery({
    queryKey: ["admin", "applications", qs.toString()],
    queryFn: ({ signal }) => listAdminApplications(qs.toString(), signal),
    placeholderData: keepPreviousData,
  });

  const rows = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? rows.length;
  const used = Object.values(filters).filter(Boolean).length;

  function set(key: keyof Filters, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function choice(
    key: keyof Filters,
    label: string,
    any: string,
    options: { id: string; name: string }[] | undefined,
  ) {
    return (
      <Field label={label} htmlFor={`screen-${key}`}>
        <Select
          id={`screen-${key}`}
          value={filters[key]}
          onChange={(e) => set(key, e.target.value)}
        >
          <option value="">{any}</option>
          {options?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </Select>
      </Field>
    );
  }

  function amount(key: keyof Filters, label: string, step?: number) {
    return (
      <Field label={label} htmlFor={`screen-${key}`}>
        <TextInput
          id={`screen-${key}`}
          type="number"
          min={0}
          step={step}
          value={filters[key]}
          onChange={(e) => set(key, e.target.value)}
        />
      </Field>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Screening"
        description="Call each person, record what you learn, and send the right ones to the employer."
        actions={
          <Button
            type="button"
            variant="secondary"
            aria-expanded={showFilters}
            aria-controls="screening-filters"
            onClick={() => setShowFilters((open) => !open)}
          >
            {used > 0 ? `Filters (${used})` : "Filters"}
          </Button>
        }
      />

      <FilterPills
        label="Show applications"
        options={VIEW_OPTIONS}
        value={view}
        onChange={(value) => {
          setView(value);
          setPage(1);
        }}
      />

      {showFilters && (
        <Panel id="screening-filters">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {choice(
              "jobId",
              "Job",
              "All jobs",
              jobs?.map((j) => ({
                id: j.id,
                name: [j.title, j.organization?.name].filter(Boolean).join(", "),
              })),
            )}
            {choice("departmentId", "Department", "All departments", taxonomies?.departments)}
            {choice("locationId", "Wants to work in", "All estates", taxonomies?.locations)}
            {choice(
              "qualificationId",
              "Qualification",
              "All qualifications",
              taxonomies?.qualifications,
            )}
            {choice("skillId", "Skill", "All skills", taxonomies?.skills)}
            {amount("experienceMin", "Experience from (years)")}
            {amount("experienceMax", "Experience to (years)")}
            {amount("salaryMin", "Expected pay from (₹)", 50000)}
            {amount("salaryMax", "Expected pay to (₹)", 50000)}
            {amount("noticePeriodMax", "Can join within (days)")}
          </div>
          {used > 0 && (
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
      )}

      {query.isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : query.isError ? (
        <ErrorPanel
          title="Could not load applications"
          message="Check your connection and try again."
          onRetry={() => query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyPanel
          title={view === "APPLIED" && !used ? "No new applications" : "No applications here"}
          body={used ? "Try fewer filters." : "Choose another view above."}
        />
      ) : (
        <>
          <DataTable
            caption="Applications"
            rows={rows}
            rowKey={(a) => a.id}
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (a) => (
                  <>
                    <Link
                      href={`/admin/screening/${a.id}`}
                      className="text-base font-bold underline-offset-4 hover:underline"
                    >
                      {a.candidate?.fullName ?? "Candidate"}
                    </Link>
                    <p className="text-muted-fg">{a.candidate?.designation}</p>
                  </>
                ),
              },
              {
                key: "job",
                header: "Job",
                render: (a) => (
                  <>
                    <p>{a.job?.title}</p>
                    <p className="text-muted-fg">
                      {[a.job?.organization?.name, a.job?.location?.name]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </>
                ),
              },
              {
                key: "exp",
                header: "Experience",
                className: "whitespace-nowrap",
                render: (a) => yearsLabel(a.candidate?.totalExperienceYears) ?? "Not given",
              },
              { key: "pay", header: "Pay they want", render: wants },
              {
                key: "notice",
                header: "Notice",
                className: "whitespace-nowrap",
                render: (a) => noticeLabel(a.candidate?.noticePeriodDays) ?? "Not given",
              },
              {
                key: "applied",
                header: "Applied",
                className: "whitespace-nowrap",
                render: (a) => <span data-visual-mask>{formatShortDate(a.createdAt)}</span>,
              },
              {
                key: "status",
                header: "Status",
                render: (a) => (
                  <div className="space-y-1">
                    <StatusBadge status={a.status} />
                    {Boolean(a.releases?.length) && (
                      <p className="whitespace-nowrap text-muted-fg">Sent to employer</p>
                    )}
                  </div>
                ),
              },
            ]}
            mobileCard={(a) => (
              <div className="space-y-3">
                <div>
                  <Link
                    href={`/admin/screening/${a.id}`}
                    className="text-lg font-bold underline-offset-4 hover:underline"
                  >
                    {a.candidate?.fullName ?? "Candidate"}
                  </Link>
                  <p className="text-sm text-text-secondary">
                    {[a.candidate?.designation, yearsLabel(a.candidate?.totalExperienceYears)]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-sm text-muted-fg">
                    For {[a.job?.title, a.job?.organization?.name].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={a.status} />
                  <span data-visual-mask className="text-sm text-muted-fg">
                    Applied {formatShortDate(a.createdAt)}
                  </span>
                </div>
              </div>
            )}
          />
          <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
