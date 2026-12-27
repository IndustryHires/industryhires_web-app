"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Field, Select, TextInput } from "@/components/ui/field";
import { FilterPills } from "@/components/ui/page";
import { PaginationBar } from "@/components/ui/pagination";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { EmptyPanel, ErrorPanel } from "@/components/ui/state-panel";
import { listPublicJobs } from "@/lib/api/jobs";
import { getTaxonomies } from "@/lib/api/taxonomy";
import type { PublicJob, TaxonomyItem } from "@/lib/api/types";
import { employmentTypeLabel, formatShortDate, jobExperienceLabel } from "@/lib/jobs-format";
import { payRange, rupees } from "@/lib/labels";
import { useDebounced } from "@/lib/use-debounced";

const PAGE_LIMIT = 12;

const NO_FILTERS = {
  q: "",
  designation: "",
  locationId: "",
  industryId: "",
  departmentId: "",
  skillId: "",
  qualificationId: "",
  experienceMin: "",
  experienceMax: "",
  salaryMin: "",
  salaryMax: "",
};
type Filters = typeof NO_FILTERS;
type FilterKey = keyof Filters;
const KEYS = Object.keys(NO_FILTERS) as FilterKey[];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function JobRow({ job }: { job: PublicJob }) {
  const verified = job.organization?.verificationStatus === "VERIFIED";
  const details = [
    jobExperienceLabel(job),
    employmentTypeLabel(job.employmentType),
    job.shift,
    job.department?.name,
    job.openings != null && plural(job.openings, "opening"),
  ].filter(Boolean);

  return (
    <li className="border-t border-border first:border-t-0">
      <Link
        href={`/jobs/${job.id}`}
        className="group -mx-2 grid gap-x-8 gap-y-3 rounded-lg px-2 py-5 transition-colors hover:bg-(--ink) hover:text-white sm:-mx-4 sm:px-4 xl:grid-cols-[minmax(0,1fr)_19rem]"
      >
        <div className="min-w-0">
          <h3 className="text-2xl font-bold text-balance [font-stretch:90%]">{job.title}</h3>
          <p className="mt-1">
            {job.organization?.name ?? "Employer"}
            {job.organization?.type === "AGENCY" && ", recruitment agency"}
            {verified && (
              <span className="ml-2 inline-block rounded-full bg-trust-soft px-2.5 text-xs font-semibold text-trust">
                Verified
              </span>
            )}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-0.5 text-text-secondary transition-colors group-hover:text-white">
            {details.map((detail) => (
              <li key={String(detail)}>{detail}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-5 xl:flex-col xl:items-end xl:text-right">
          <p className="text-lg font-bold">{job.location?.name ?? "Location not given"}</p>
          <p className="font-bold">
            {(job.salaryDisclosed && payRange(job.salaryMin, job.salaryMax)) || (
              <span className="font-normal">Pay not shown</span>
            )}
          </p>
          <p
            data-visual-mask
            className="text-sm text-muted-fg transition-colors group-hover:text-white xl:mt-auto"
          >
            {job.closingDate
              ? `Closes ${formatShortDate(job.closingDate)}`
              : `Posted ${formatShortDate(job.publishedAt ?? job.createdAt)}`}
          </p>
        </div>
      </Link>
    </li>
  );
}

/** Search, filters and results. Every choice is kept in the address, so a search can be shared. */
export function JobsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<Filters>(() => {
    const start = { ...NO_FILTERS };
    for (const key of KEYS) start[key] = searchParams.get(key) ?? "";
    return start;
  });
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get("page")) || 1));
  const [sheetOpen, setSheetOpen] = useState(false);

  // Choices apply at once. Typing waits until the person stops.
  const q = useDebounced(filters.q, 260);
  const designation = useDebounced(filters.designation, 260);

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, q, designation })) {
    if (value.trim()) qs.set(key, value.trim());
  }
  if (page > 1) qs.set("page", String(page));
  const search = qs.toString();

  useEffect(() => {
    router.replace(search ? `/jobs?${search}` : "/jobs", { scroll: false });
  }, [search, router]);

  const taxonomies = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  }).data;

  const query = useQuery({
    queryKey: ["public-jobs", search],
    queryFn: ({ signal }) =>
      listPublicJobs(
        { ...Object.fromEntries(new URLSearchParams(search)), page, limit: PAGE_LIMIT },
        signal,
      ),
    placeholderData: keepPreviousData,
  });
  const jobs = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? jobs.length;

  function set(key: FilterKey, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }
  function clearAll() {
    setFilters(NO_FILTERS);
    setPage(1);
  }

  const nameIn = (items: TaxonomyItem[] | undefined, id: string, otherwise: string) =>
    items?.find((item) => item.id === id)?.name ?? otherwise;
  const chipText: Record<FilterKey, (value: string) => string> = {
    q: (v) => `“${v}”`,
    designation: (v) => `Job title: ${v}`,
    locationId: (v) => nameIn(taxonomies?.locations, v, "Estate"),
    industryId: (v) => nameIn(taxonomies?.industries, v, "Industry"),
    departmentId: (v) => nameIn(taxonomies?.departments, v, "Department"),
    skillId: (v) => nameIn(taxonomies?.skills, v, "Skill"),
    qualificationId: (v) => nameIn(taxonomies?.qualifications, v, "Qualification"),
    experienceMin: (v) => `At least ${v} years`,
    experienceMax: (v) => `Up to ${v} years`,
    salaryMin: (v) => `Pay from ${rupees(Number(v))}`,
    salaryMax: (v) => `Pay up to ${rupees(Number(v))}`,
  };
  const active = KEYS.filter((key) => filters[key].trim());

  // The same controls appear beside the list and in the phone panel, so ids need a prefix.
  function choice(
    prefix: string,
    key: FilterKey,
    label: string,
    all: string,
    items?: TaxonomyItem[],
  ) {
    const id = `${prefix}-${key}`;
    return (
      <Field label={label} htmlFor={id}>
        <Select id={id} value={filters[key]} onChange={(e) => set(key, e.target.value)}>
          <option value="">{all}</option>
          {items?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  function number(prefix: string, key: FilterKey, label: string, max?: number, step?: number) {
    const id = `${prefix}-${key}`;
    return (
      <Field label={label} htmlFor={id}>
        <TextInput
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={step}
          value={filters[key]}
          onChange={(e) => set(key, e.target.value)}
        />
      </Field>
    );
  }
  function controls(prefix: string) {
    return (
      <div className="space-y-5">
        {choice(prefix, "locationId", "Estate", "All estates", taxonomies?.locations)}
        {choice(prefix, "departmentId", "Department", "All departments", taxonomies?.departments)}
        <Field label="Job title" htmlFor={`${prefix}-designation`}>
          <TextInput
            id={`${prefix}-designation`}
            placeholder="Shift engineer"
            value={filters.designation}
            onChange={(e) => set("designation", e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          {number(prefix, "experienceMin", "Years from", 60)}
          {number(prefix, "experienceMax", "Years to", 60)}
        </div>
        <div>
          <div className="grid grid-cols-2 gap-3">
            {number(prefix, "salaryMin", "Pay from (₹)", undefined, 50000)}
            {number(prefix, "salaryMax", "Pay to (₹)", undefined, 50000)}
          </div>
          <p className="mt-1.5 text-sm text-muted-fg">
            A year. Leaves out jobs that do not show their pay.
          </p>
        </div>
        {choice(prefix, "skillId", "Skill", "Any skill", taxonomies?.skills)}
        {choice(
          prefix,
          "qualificationId",
          "Qualification",
          "Any qualification",
          taxonomies?.qualifications,
        )}
        {choice(prefix, "industryId", "Industry", "All industries", taxonomies?.industries)}
      </div>
    );
  }

  return (
    <>
      <div className="page-copy">
        <h1 className="display page-title">Find jobs</h1>
        <p className="page-lead mb-0!">
          We check every employer and read every job before you see it.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="min-w-0 flex-1 basis-72">
          <label htmlFor="jobs-search" className="sr-only">
            Search roles by title, designation, or description
          </label>
          <TextInput
            id="jobs-search"
            type="search"
            placeholder="Search by job title or any word"
            className="min-h-15 rounded-(--radius) border-transparent px-5 text-lg"
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
          />
        </div>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button type="button" size="lg" className="min-h-15 w-full sm:w-auto lg:hidden">
              Filters{active.length > 0 && ` (${active.length})`}
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader title="Filter openings" />
            <div className="flex-1 overflow-y-auto px-5 pb-6">{controls("sheet")}</div>
            <div className="border-t border-border p-4">
              <Button
                type="button"
                size="lg"
                className="w-full"
                onClick={() => setSheetOpen(false)}
              >
                Show {plural(total, "role")}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {taxonomies && taxonomies.locations.length > 0 && (
        <div className="mt-2">
          <FilterPills
            label="Estate"
            value={filters.locationId}
            onChange={(id) => set("locationId", id === filters.locationId ? "" : id)}
            options={[
              { value: "", label: "All estates" },
              ...taxonomies.locations.map((l) => ({ value: l.id, label: l.name })),
            ]}
          />
        </div>
      )}

      <div className="mt-3 grid items-start gap-(--gap) lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside aria-label="Job filters" className="panel hidden p-6 lg:block">
          <h2 className="mb-5 text-xl font-bold">Filters</h2>
          {controls("side")}
        </aside>

        <section aria-label="Search results" className="min-w-0">
          {query.isError ? (
            <ErrorPanel
              title="The jobs did not load"
              message="Check your connection and try again."
              onRetry={() => query.refetch()}
            />
          ) : (
            <>
              <div className="panel px-5 py-5 sm:px-8 sm:py-7">
                <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-3 pb-3">
                  <h2 className="text-xl font-bold tabular-nums" aria-live="polite">
                    {query.data ? `${plural(total, "job")} open` : "Loading jobs"}
                  </h2>
                  {active.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {active.map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => set(key, "")}
                          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-(--bg-canvas) px-4 text-sm font-medium transition-colors hover:bg-(--btn-quiet-hover)"
                        >
                          <span className="sr-only">Remove filter </span>
                          {chipText[key](filters[key])}
                          <X size={13} weight="bold" aria-hidden="true" />
                        </button>
                      ))}
                      {jobs.length > 0 && active.length > 1 && (
                        <Button type="button" variant="ghost" size="sm" onClick={clearAll}>
                          Clear all
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {query.isLoading ? (
                  <div role="status" aria-label="Loading">
                    {Array.from({ length: 6 }, (_, i) => (
                      <div key={i} className="h-36 border-t border-border py-6 first:border-t-0">
                        <div className="h-7 w-3/5 animate-pulse rounded-full bg-(--bg-canvas)" />
                        <div className="mt-4 h-4 w-2/5 animate-pulse rounded-full bg-(--bg-canvas)" />
                      </div>
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <EmptyPanel
                    className="px-0! sm:px-0!"
                    title="No matching roles found"
                    body="Try another estate, fewer filters or a shorter search."
                    action={
                      active.length > 0 && (
                        <Button type="button" onClick={clearAll}>
                          Clear filters
                        </Button>
                      )
                    }
                  />
                ) : (
                  <ul className="border-t border-border">
                    {jobs.map((job) => (
                      <JobRow key={job.id} job={job} />
                    ))}
                  </ul>
                )}
              </div>
              {jobs.length > 0 && (
                <div className="mt-4">
                  <PaginationBar
                    page={page}
                    limit={PAGE_LIMIT}
                    total={total}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
