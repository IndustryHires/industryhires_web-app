"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  Funnel,
  MagnifyingGlass,
  MapPin,
  SealCheck,
  X,
} from "@phosphor-icons/react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Field, Select, TextInput } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { EmptyPanel, ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { listPublicJobs } from "@/lib/api/jobs";
import { getTaxonomies } from "@/lib/api/taxonomy";
import {
  employmentTypeLabel,
  formatShortDate,
  jobExperienceLabel,
  jobLocationLabel,
  jobSalaryLabel,
} from "@/lib/jobs-format";

const PAGE_LIMIT = 12;

function JobsBoardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [qInput, setQInput] = useState(searchParams.get("q") ?? "");
  const [locationId, setLocationId] = useState(searchParams.get("locationId") ?? "");
  const [industryId, setIndustryId] = useState(searchParams.get("industryId") ?? "");
  const [departmentId, setDepartmentId] = useState(searchParams.get("departmentId") ?? "");
  const [skillId, setSkillId] = useState(searchParams.get("skillId") ?? "");
  const [qualificationId, setQualificationId] = useState(
    searchParams.get("qualificationId") ?? "",
  );
  const [designationInput, setDesignationInput] = useState(
    searchParams.get("designation") ?? "",
  );
  const [experienceMin, setExperienceMin] = useState(searchParams.get("experienceMin") ?? "");
  const [experienceMax, setExperienceMax] = useState(searchParams.get("experienceMax") ?? "");
  const [salaryMin, setSalaryMin] = useState(searchParams.get("salaryMin") ?? "");
  const [salaryMax, setSalaryMax] = useState(searchParams.get("salaryMax") ?? "");
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get("page"));
    return Number.isFinite(p) && p > 0 ? p : 1;
  });

  const [debouncedQ, setDebouncedQ] = useState(qInput);
  const [debouncedDesignation, setDebouncedDesignation] = useState(designationInput);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // Debounce keyword input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(qInput.trim()), 260);
    return () => clearTimeout(timer);
  }, [qInput]);

  // Debounce designation input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedDesignation(designationInput.trim()), 260);
    return () => clearTimeout(timer);
  }, [designationInput]);

  // Sync filters to URL
  useEffect(() => {
    const qs = new URLSearchParams();
    if (debouncedQ) qs.set("q", debouncedQ);
    if (locationId) qs.set("locationId", locationId);
    if (industryId) qs.set("industryId", industryId);
    if (departmentId) qs.set("departmentId", departmentId);
    if (debouncedDesignation) qs.set("designation", debouncedDesignation);
    if (skillId) qs.set("skillId", skillId);
    if (qualificationId) qs.set("qualificationId", qualificationId);
    if (experienceMin) qs.set("experienceMin", experienceMin);
    if (experienceMax) qs.set("experienceMax", experienceMax);
    if (salaryMin) qs.set("salaryMin", salaryMin);
    if (salaryMax) qs.set("salaryMax", salaryMax);
    if (page > 1) qs.set("page", String(page));
    const nextUrl = qs.toString() ? `/jobs?${qs.toString()}` : "/jobs";
    router.replace(nextUrl, { scroll: false });
  }, [
    debouncedQ,
    debouncedDesignation,
    locationId,
    industryId,
    departmentId,
    skillId,
    qualificationId,
    experienceMin,
    experienceMax,
    salaryMin,
    salaryMax,
    page,
    router,
  ]);

  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });
  const taxonomies = taxQuery.data ?? null;

  const jobsQuery = useQuery({
    queryKey: [
      "public-jobs",
      page,
      debouncedQ,
      locationId,
      industryId,
      departmentId,
      skillId,
      debouncedDesignation,
      qualificationId,
      experienceMin,
      experienceMax,
      salaryMin,
      salaryMax,
    ],
    queryFn: ({ signal }) =>
      listPublicJobs(
        {
          page,
          limit: PAGE_LIMIT,
          q: debouncedQ || undefined,
          designation: debouncedDesignation || undefined,
          locationId: locationId || undefined,
          industryId: industryId || undefined,
          departmentId: departmentId || undefined,
          skillId: skillId || undefined,
          qualificationId: qualificationId || undefined,
          experienceMin: experienceMin ? Number(experienceMin) : undefined,
          experienceMax: experienceMax ? Number(experienceMax) : undefined,
          salaryMin: salaryMin ? Number(salaryMin) : undefined,
          salaryMax: salaryMax ? Number(salaryMax) : undefined,
        },
        signal,
      ),
  });

  const jobs = jobsQuery.data?.data ?? [];
  const total = jobsQuery.data?.meta?.total ?? jobs.length;
  const status: "loading" | "ok" | "error" = jobsQuery.isLoading
    ? "loading"
    : jobsQuery.isError
      ? "error"
      : "ok";
  const errorMsg =
    jobsQuery.error instanceof Error
      ? jobsQuery.error.message
      : "Could not fetch open jobs.";

  const clearAllFilters = useCallback(() => {
    setQInput("");
    setDebouncedQ("");
    setLocationId("");
    setIndustryId("");
    setDepartmentId("");
    setSkillId("");
    setQualificationId("");
    setDesignationInput("");
    setDebouncedDesignation("");
    setExperienceMin("");
    setExperienceMax("");
    setSalaryMin("");
    setSalaryMax("");
    setPage(1);
  }, []);

  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (debouncedQ) {
      chips.push({
        key: "q",
        label: `Keyword: ${debouncedQ}`,
        clear: () => {
          setQInput("");
          setDebouncedQ("");
          setPage(1);
        },
      });
    }
    if (locationId) {
      const name = taxonomies?.locations.find((x) => x.id === locationId)?.name ?? "Belt";
      chips.push({ key: "loc", label: name, clear: () => { setLocationId(""); setPage(1); } });
    }
    if (industryId) {
      const name = taxonomies?.industries.find((x) => x.id === industryId)?.name ?? "Industry";
      chips.push({ key: "ind", label: name, clear: () => { setIndustryId(""); setPage(1); } });
    }
    if (departmentId) {
      const name = taxonomies?.departments.find((x) => x.id === departmentId)?.name ?? "Department";
      chips.push({ key: "dept", label: name, clear: () => { setDepartmentId(""); setPage(1); } });
    }
    if (skillId) {
      const name = taxonomies?.skills.find((x) => x.id === skillId)?.name ?? "Skill";
      chips.push({ key: "skill", label: name, clear: () => { setSkillId(""); setPage(1); } });
    }
    if (qualificationId) {
      const name =
        taxonomies?.qualifications.find((x) => x.id === qualificationId)?.name ?? "Qualification";
      chips.push({ key: "qual", label: name, clear: () => { setQualificationId(""); setPage(1); } });
    }
    if (debouncedDesignation) {
      chips.push({
        key: "desig",
        label: `Designation: ${debouncedDesignation}`,
        clear: () => {
          setDesignationInput("");
          setDebouncedDesignation("");
          setPage(1);
        },
      });
    }
    if (experienceMin) {
      chips.push({
        key: "exp",
        label: `${experienceMin}+ yrs`,
        clear: () => { setExperienceMin(""); setPage(1); },
      });
    }
    if (experienceMax) {
      chips.push({
        key: "expmax",
        label: `Up to ${experienceMax} yrs`,
        clear: () => { setExperienceMax(""); setPage(1); },
      });
    }
    if (salaryMin) {
      chips.push({
        key: "sal",
        label: `Min ₹${Number(salaryMin).toLocaleString("en-IN")}`,
        clear: () => { setSalaryMin(""); setPage(1); },
      });
    }
    if (salaryMax) {
      chips.push({
        key: "salmax",
        label: `Max ₹${Number(salaryMax).toLocaleString("en-IN")}`,
        clear: () => { setSalaryMax(""); setPage(1); },
      });
    }
    return chips;
  }, [
    debouncedQ,
    debouncedDesignation,
    locationId,
    industryId,
    departmentId,
    skillId,
    qualificationId,
    experienceMin,
    experienceMax,
    salaryMin,
    salaryMax,
    taxonomies,
  ]);

  const filterControls = (
    <div className="space-y-4">
      <Field label="Industrial belt" htmlFor="filter-location">
        <Select
          id="filter-location"
          value={locationId}
          onChange={(e) => {
            setLocationId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Gujarat belts</option>
          {(taxonomies?.locations ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Department" htmlFor="filter-department">
        <Select
          id="filter-department"
          value={departmentId}
          onChange={(e) => {
            setDepartmentId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All departments</option>
          {(taxonomies?.departments ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Industry sector" htmlFor="filter-industry">
        <Select
          id="filter-industry"
          value={industryId}
          onChange={(e) => {
            setIndustryId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All industries</option>
          {(taxonomies?.industries ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Skill" htmlFor="filter-skill">
        <Select
          id="filter-skill"
          value={skillId}
          onChange={(e) => {
            setSkillId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Any skill</option>
          {(taxonomies?.skills ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Qualification" htmlFor="filter-qualification">
        <Select
          id="filter-qualification"
          value={qualificationId}
          onChange={(e) => {
            setQualificationId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Any qualification</option>
          {(taxonomies?.qualifications ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Designation" htmlFor="filter-designation">
        <TextInput
          id="filter-designation"
          placeholder="e.g., Shift Engineer"
          value={designationInput}
          onChange={(e) => {
            setDesignationInput(e.target.value);
            setPage(1);
          }}
        />
      </Field>

      <Field label="Minimum experience (years)" htmlFor="filter-exp">
        <TextInput
          id="filter-exp"
          type="number"
          min={0}
          max={40}
          placeholder="e.g., 3"
          value={experienceMin}
          onChange={(e) => {
            setExperienceMin(e.target.value);
            setPage(1);
          }}
        />
      </Field>

      <Field label="Maximum experience (years)" htmlFor="filter-exp-max">
        <TextInput
          id="filter-exp-max"
          type="number"
          min={0}
          max={60}
          placeholder="e.g., 8"
          value={experienceMax}
          onChange={(e) => {
            setExperienceMax(e.target.value);
            setPage(1);
          }}
        />
      </Field>

      <Field label="Min disclosed salary (INR / yr)" htmlFor="filter-salary">
        <TextInput
          id="filter-salary"
          type="number"
          min={0}
          step={50000}
          placeholder="e.g., 600000"
          value={salaryMin}
          onChange={(e) => {
            setSalaryMin(e.target.value);
            setPage(1);
          }}
        />
      </Field>

      <Field label="Max disclosed salary (INR / yr)" htmlFor="filter-salary-max">
        <TextInput
          id="filter-salary-max"
          type="number"
          min={0}
          step={50000}
          placeholder="e.g., 1200000"
          value={salaryMax}
          onChange={(e) => {
            setSalaryMax(e.target.value);
            setPage(1);
          }}
        />
      </Field>

      {activeFilters.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearAllFilters}
          className="w-full"
        >
          Reset all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6">
      {/* Header + Search Bar */}
      <div className="border-b border-border pb-6">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-accent">
          Verified Industrial Openings
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-text">
              Open roles across Gujarat
            </h1>
            <p className="mt-1.5 text-sm text-muted-fg">
              Every listing is moderated by IndustryHires before publication.
            </p>
          </div>
          <p className="text-xs font-medium text-muted-fg tabular-nums">
            {status === "ok" ? `${total} open role${total === 1 ? "" : "s"}` : "Searching…"}
          </p>
        </div>

        {/* Search + Mobile Filter Trigger */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg"
              aria-hidden="true"
            />
            <label htmlFor="jobs-search" className="sr-only">
              Search roles by title, designation, or description
            </label>
            <TextInput
              id="jobs-search"
              type="search"
              placeholder="Search by role title, designation, or description…"
              className="pl-9"
              value={qInput}
              onChange={(e) => {
                setQInput(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="lg:hidden">
            <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
              <SheetTrigger asChild>
                <Button type="button" variant="secondary" className="w-full sm:w-auto">
                  <Funnel size={15} weight="duotone" aria-hidden="true" />
                  Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader
                  title="Filter openings"
                  description="Narrow by belt, department, skill, or experience."
                />
                <div className="flex-1 overflow-y-auto p-5">{filterControls}</div>
                <div className="border-t border-border p-4">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => setFilterSheetOpen(false)}
                  >
                    Show {total} role{total === 1 ? "" : "s"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Quick Belt Chips */}
        {taxonomies && taxonomies.locations.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setLocationId("");
                setPage(1);
              }}
              className={`inline-flex min-h-8 shrink-0 items-center rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
                !locationId
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-text-secondary hover:text-text"
              }`}
            >
              All belts
            </button>
            {taxonomies.locations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  setLocationId(loc.id === locationId ? "" : loc.id);
                  setPage(1);
                }}
                className={`inline-flex min-h-8 shrink-0 items-center rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  locationId === loc.id
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-surface text-text-secondary hover:text-text"
                }`}
              >
                {loc.name}
              </button>
            ))}
          </div>
        )}

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeFilters.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex min-h-7 items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2.5 text-xs font-medium text-accent cursor-pointer"
              >
                {chip.label}
                <X size={12} weight="bold" aria-hidden="true" />
                <span className="sr-only">Remove filter {chip.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-medium text-muted-fg hover:text-text cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Layout: Sidebar (Desktop) + Results List */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside
          aria-label="Job filters"
          className="hidden h-fit rounded-xl border border-border bg-surface p-5 shadow-card lg:block"
        >
          <h2 className="font-display text-sm font-bold text-text">Filters</h2>
          <div className="mt-4">{filterControls}</div>
        </aside>

        <section aria-label="Search results" className="min-w-0 space-y-4">
          {status === "loading" && <ListSkeleton rows={5} />}

          {status === "error" && (
            <ErrorPanel
              title="Unable to load roles"
              message={errorMsg}
              onRetry={() => jobsQuery.refetch()}
            />
          )}

          {status === "ok" && jobs.length === 0 && (
            <EmptyPanel
              title="No matching roles found"
              body="Try widening your belt, experience, or keyword filters to see more open industrial roles."
              action={
                activeFilters.length > 0 ? (
                  <Button type="button" variant="secondary" size="sm" onClick={clearAllFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          )}

          {status === "ok" && jobs.length > 0 && (
            <>
              <ul className="space-y-3">
                {jobs.map((job) => {
                  const salary = jobSalaryLabel(job);
                  return (
                    <li key={job.id}>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="group block rounded-xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-accent"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                              <span className="inline-flex items-center gap-1 font-medium">
                                {job.organization?.verificationStatus === "VERIFIED" && (
                                  <SealCheck
                                    size={14}
                                    weight="fill"
                                    className="text-trust"
                                    aria-label="Verified employer"
                                  />
                                )}
                                {job.organization?.name ?? "Verified Organization"}
                              </span>
                              {job.clientCompanyName && (
                                <span className="text-muted-fg">
                                  · Hiring for {job.clientCompanyName}
                                </span>
                              )}
                            </div>

                            <h2 className="mt-1.5 font-display text-lg font-bold text-text transition-colors group-hover:text-accent">
                              {job.title}
                            </h2>

                            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={14} className="text-muted-fg" aria-hidden="true" />
                                {jobLocationLabel(job)}
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Briefcase size={14} className="text-muted-fg" aria-hidden="true" />
                                {jobExperienceLabel(job)}
                              </span>
                              {job.department?.name && <span>{job.department.name}</span>}
                              {salary && (
                                <span className="font-semibold text-trust tabular-nums">
                                  {salary}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-row items-center justify-between gap-2 sm:flex-col sm:items-end">
                            <span className="rounded-full border border-border bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-muted-fg">
                              {employmentTypeLabel(job.employmentType)}
                            </span>
                            {job.publishedAt && (
                              <time
                                data-visual-mask
                                className="text-[11px] text-muted-fg tabular-nums"
                              >
                                {formatShortDate(job.publishedAt)}
                              </time>
                            )}
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <PaginationBar
                page={page}
                limit={PAGE_LIMIT}
                total={total}
                onPageChange={(next) => {
                  setPage(next);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
              <ListSkeleton rows={5} />
            </div>
          }
        >
          <JobsBoardInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
