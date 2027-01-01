"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { LocationPicker } from "@/components/home/location-picker";
import { JobCard } from "@/components/jobs/job-card";
import { Button } from "@/components/ui/button";
import { Field, Select, TextInput } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { EmptyPanel, ErrorPanel } from "@/components/ui/state-panel";
import { listPublicJobs } from "@/lib/api/jobs";
import { getTaxonomies } from "@/lib/api/taxonomy";
import type { TaxonomyItem } from "@/lib/api/types";
import { fetchHomeBoard, placeName, toBoardJob } from "@/lib/home-board";
import { rupees } from "@/lib/labels";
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

  const boardQuery = useQuery({
    queryKey: ["home-board"],
    queryFn: ({ signal }) => fetchHomeBoard(signal),
  });
  const board = boardQuery.data;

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
    locationId: (v) => nameIn(taxonomies?.locations, v, "Location"),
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
  // Search and location have their own controls, so the button counts only the rest.
  const inSheet = active.filter((key) => key !== "q" && key !== "locationId").length;

  function choice(key: FilterKey, label: string, all: string, items?: TaxonomyItem[]) {
    const id = `filter-${key}`;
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
  function number(key: FilterKey, label: string, max?: number, step?: number) {
    const id = `filter-${key}`;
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
  const controls = (
    <div className="space-y-5">
      {choice("departmentId", "Department", "All departments", taxonomies?.departments)}
      <Field label="Job title" htmlFor="filter-designation">
        <TextInput
          id="filter-designation"
          placeholder="Shift engineer"
          value={filters.designation}
          onChange={(e) => set("designation", e.target.value)}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        {number("experienceMin", "Years from", 60)}
        {number("experienceMax", "Years to", 60)}
      </div>
      <div>
        <div className="grid grid-cols-2 gap-3">
          {number("salaryMin", "Pay from (₹)", undefined, 50000)}
          {number("salaryMax", "Pay to (₹)", undefined, 50000)}
        </div>
        <p className="mt-1.5 text-sm text-muted-fg">
          A year. Leaves out jobs that do not show their pay.
        </p>
      </div>
      {choice("skillId", "Skill", "Any skill", taxonomies?.skills)}
      {choice("qualificationId", "Qualification", "Any qualification", taxonomies?.qualifications)}
      {choice("industryId", "Industry", "All industries", taxonomies?.industries)}
    </div>
  );

  // The picker lists places with open jobs. A shared link may name one that has none.
  const places = board?.locations ?? [];
  const linked = taxonomies?.locations.find((l) => l.id === filters.locationId);
  const locations =
    linked && !places.some((l) => l.id === linked.id)
      ? [...places, { id: linked.id, name: placeName(linked), count: 0 }]
      : places;

  return (
    <div className="job-board">
      <div className="board-top">
        <h1 className="display section-title">Find Jobs</h1>
        <h2 className="board-total" aria-live="polite">
          {query.data ? plural(total, "Job") : "Loading jobs"}
        </h2>
      </div>
      <p className="board-note">
        Find industrial job opportunities across India’s industrial locations.
      </p>

      <div
        role="search"
        aria-label="Search open jobs"
        className="board-search board-search-filters"
      >
        <div className="board-field">
          <MagnifyingGlass size={22} aria-hidden="true" />
          <input
            type="search"
            autoComplete="off"
            aria-label="Search roles by title, designation, or description"
            placeholder="Search by title or keyword"
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
          />
        </div>
        <LocationPicker
          locations={locations}
          total={board?.total ?? total}
          value={filters.locationId}
          onChange={(id) => set("locationId", id)}
          loading={boardQuery.isPending}
        />
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button type="button" size="lg" className="min-h-14">
              Filters{inSheet > 0 && ` (${inSheet})`}
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader title="Filter openings" />
            <div className="flex-1 overflow-y-auto px-5 pb-6">{controls}</div>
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

      {active.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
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

      <section aria-label="Search results">
        {query.isError ? (
          <ErrorPanel
            title="The jobs did not load"
            message="Check your connection and try again."
            onRetry={() => query.refetch()}
          />
        ) : query.isLoading ? (
          <div className="board-list" role="status" aria-label="Loading">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="board-card board-card-empty" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyPanel
            className="px-0! sm:px-0!"
            title="No matching roles found"
            body="Try another location, fewer filters or a shorter search."
            action={
              active.length > 0 && (
                <Button type="button" onClick={clearAll}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <ul className="board-list" aria-busy={query.isPlaceholderData}>
              {jobs.map((job) => (
                <li key={job.id}>
                  <JobCard job={toBoardJob(job)} />
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <PaginationBar page={page} limit={PAGE_LIMIT} total={total} onPageChange={setPage} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
