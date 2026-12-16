"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { PaginationBar } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyPanel, ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { listAdminApplications, listAdminJobs } from "@/lib/api/admin";
import { getTaxonomies } from "@/lib/api/taxonomy";
import { formatShortDate } from "@/lib/jobs-format";

const PAGE_LIMIT = 20;

type QueueTab =
  | "NEEDS_SCREENING"
  | "SHORTLISTED_UNRELEASED"
  | "ON_HOLD"
  | "RELEASED"
  | "ALL";

export default function AdminScreeningQueuePage() {
  const [tab, setTab] = useState<QueueTab>("NEEDS_SCREENING");
  const [page, setPage] = useState(1);
  const [jobId, setJobId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [expMin, setExpMin] = useState("");
  const [expMax, setExpMax] = useState("");
  const [qualificationId, setQualificationId] = useState("");
  const [skillId, setSkillId] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [noticePeriodMax, setNoticePeriodMax] = useState("");
  const [debouncedExp, setDebouncedExp] = useState({
    min: "",
    max: "",
    salaryMin: "",
    salaryMax: "",
    noticePeriodMax: "",
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedExp({
        min: expMin.trim(),
        max: expMax.trim(),
        salaryMin: salaryMin.trim(),
        salaryMax: salaryMax.trim(),
        noticePeriodMax: noticePeriodMax.trim(),
      });
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [expMin, expMax, salaryMin, salaryMax, noticePeriodMax]);

  const taxQuery = useQuery({
    queryKey: ["taxonomies"],
    queryFn: ({ signal }) => getTaxonomies(signal),
  });
  const jobsQuery = useQuery({
    queryKey: ["admin", "jobs", "picker"],
    queryFn: ({ signal }) => listAdminJobs("page=1&limit=100", signal),
  });
  const taxonomies = taxQuery.data;
  const jobOptions = jobsQuery.data?.data ?? [];
  const hasFilters = Boolean(
    jobId ||
      departmentId ||
      locationId ||
      expMin ||
      expMax ||
      qualificationId ||
      skillId ||
      salaryMin ||
      salaryMax ||
      noticePeriodMax,
  );

  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (jobId) qs.set("jobId", jobId);
  if (departmentId) qs.set("departmentId", departmentId);
  if (locationId) qs.set("locationId", locationId);
  if (debouncedExp.min) qs.set("experienceMin", debouncedExp.min);
  if (debouncedExp.max) qs.set("experienceMax", debouncedExp.max);
  if (qualificationId) qs.set("qualificationId", qualificationId);
  if (skillId) qs.set("skillId", skillId);
  if (debouncedExp.salaryMin) qs.set("salaryMin", debouncedExp.salaryMin);
  if (debouncedExp.salaryMax) qs.set("salaryMax", debouncedExp.salaryMax);
  if (debouncedExp.noticePeriodMax) {
    qs.set("noticePeriodMax", debouncedExp.noticePeriodMax);
  }
  if (tab === "NEEDS_SCREENING") {
    // Pending screening includes both fresh APPLIED and in-progress UNDER_SCREENING.
    // The list API takes a single status, so we omit status and filter client-side below.
    qs.set("released", "false");
  } else if (tab === "SHORTLISTED_UNRELEASED") {
    qs.set("released", "false");
    qs.set("status", "SHORTLISTED");
  } else if (tab === "ON_HOLD") {
    qs.set("status", "ON_HOLD");
  } else if (tab === "RELEASED") {
    qs.set("released", "true");
  }

  const appsQuery = useQuery({
    queryKey: ["admin", "applications", tab, qs.toString()],
    queryFn: ({ signal }) => listAdminApplications(qs.toString(), signal),
  });

  // Backend list takes a single status; pending screening spans APPLIED + UNDER_SCREENING.
  const rows = (() => {
    const data = appsQuery.data?.data ?? [];
    if (tab !== "NEEDS_SCREENING") return data;
    return data.filter(
      (a) => a.status === "APPLIED" || a.status === "UNDER_SCREENING",
    );
  })();
  const total =
    tab === "NEEDS_SCREENING"
      ? rows.length
      : (appsQuery.data?.meta?.total ?? rows.length);

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-5">
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent">
          Operations Workbench
        </p>
        <h1 className="mt-1 font-display text-3xl leading-tight text-text">
          Screening Queue
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Review incoming candidate applications, complete the structured rubric,
          and explicitly release shortlists to verified employers.
        </p>
      </header>

      <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 shadow-card sm:grid-cols-2 lg:grid-cols-6">
        <Field label="Vacancy" htmlFor="screen-filter-job" className="lg:col-span-2">
          <Select
            id="screen-filter-job"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All vacancies</option>
            {jobOptions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
                {j.organization?.name ? ` — ${j.organization.name}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Department" htmlFor="screen-filter-dept">
          <Select
            id="screen-filter-dept"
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
        <Field label="Preferred area" htmlFor="screen-filter-loc">
          <Select
            id="screen-filter-loc"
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
        <Field label="Min exp (yrs)" htmlFor="screen-filter-exp-min">
          <TextInput
            id="screen-filter-exp-min"
            type="number"
            min={0}
            value={expMin}
            onChange={(e) => setExpMin(e.target.value)}
          />
        </Field>
        <Field label="Max exp (yrs)" htmlFor="screen-filter-exp-max">
          <TextInput
            id="screen-filter-exp-max"
            type="number"
            min={0}
            value={expMax}
            onChange={(e) => setExpMax(e.target.value)}
          />
        </Field>
        <Field label="Qualification" htmlFor="screen-filter-qual">
          <Select
            id="screen-filter-qual"
            value={qualificationId}
            onChange={(e) => {
              setQualificationId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All qualifications</option>
            {taxonomies?.qualifications.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Skill" htmlFor="screen-filter-skill">
          <Select
            id="screen-filter-skill"
            value={skillId}
            onChange={(e) => {
              setSkillId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All skills</option>
            {taxonomies?.skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Min salary (INR/yr)" htmlFor="screen-filter-sal-min">
          <TextInput
            id="screen-filter-sal-min"
            type="number"
            min={0}
            step={50000}
            value={salaryMin}
            onChange={(e) => setSalaryMin(e.target.value)}
          />
        </Field>
        <Field label="Max salary (INR/yr)" htmlFor="screen-filter-sal-max">
          <TextInput
            id="screen-filter-sal-max"
            type="number"
            min={0}
            step={50000}
            value={salaryMax}
            onChange={(e) => setSalaryMax(e.target.value)}
          />
        </Field>
        <Field label="Max notice (days)" htmlFor="screen-filter-notice-max">
          <TextInput
            id="screen-filter-notice-max"
            type="number"
            min={0}
            value={noticePeriodMax}
            onChange={(e) => setNoticePeriodMax(e.target.value)}
          />
        </Field>
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-6">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setJobId("");
                setDepartmentId("");
                setLocationId("");
                setExpMin("");
                setExpMax("");
                setQualificationId("");
                setSkillId("");
                setSalaryMin("");
                setSalaryMax("");
                setNoticePeriodMax("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => {
          setTab(v as QueueTab);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="NEEDS_SCREENING">Needs Screening</TabsTrigger>
          <TabsTrigger value="SHORTLISTED_UNRELEASED">
            Shortlisted (Unreleased)
          </TabsTrigger>
          <TabsTrigger value="ON_HOLD">On Hold</TabsTrigger>
          <TabsTrigger value="RELEASED">Released</TabsTrigger>
          <TabsTrigger value="ALL">All Applications</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-6">
          {appsQuery.isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : appsQuery.isError ? (
            <ErrorPanel
              message="Could not load screening queue."
              onRetry={() => appsQuery.refetch()}
            />
          ) : rows.length === 0 ? (
            <EmptyPanel
              title="Queue is empty"
              body="No applications currently match this screening queue filter."
            />
          ) : (
            <>
              <DataTable
                caption="Admin screening queue"
                rows={rows}
                rowKey={(a) => a.id}
                columns={[
                  {
                    key: "candidate",
                    header: "Candidate",
                    render: (a) => (
                      <div>
                        <p className="font-semibold text-text">
                          {a.candidate?.fullName ?? "Candidate"}
                        </p>
                        <p className="text-xs text-muted-fg">
                          {a.candidate?.user?.email ?? ""}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "job",
                    header: "Role & Organization",
                    render: (a) => (
                      <div>
                        <p className="text-sm font-medium text-text">
                          {a.job?.title ?? "Role"}
                        </p>
                        <p className="text-xs text-muted-fg">
                          {a.job?.organization?.name ?? "Organization"}
                          {a.job?.location?.name ? ` · ${a.job.location.name}` : ""}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status & Release",
                    render: (a) => (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={a.status} />
                        {(a.releases?.length ?? 0) > 0 && (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-soft-fg">
                            Released
                          </span>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: "date",
                    header: "Applied",
                    render: (a) => (
                      <time
                        data-visual-mask
                        className="font-mono-code text-xs text-muted-fg tabular-nums"
                      >
                        {formatShortDate(a.createdAt)}
                      </time>
                    ),
                  },
                  {
                    key: "open",
                    header: "Workbench",
                    align: "right",
                    render: (a) => (
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/admin/screening/${a.id}`}>
                          Open screening
                        </Link>
                      </Button>
                    ),
                  },
                ]}
                mobileCard={(a) => (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-text">
                          {a.candidate?.fullName ?? "Candidate"}
                        </p>
                        <p className="text-xs text-muted-fg">
                          {a.job?.title ?? "Role"} ·{" "}
                          {a.job?.organization?.name ?? ""}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                      <span
                        data-visual-mask
                        className="font-mono-code text-muted-fg"
                      >
                        {formatShortDate(a.createdAt)}
                      </span>
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/admin/screening/${a.id}`}>
                          Open screening
                        </Link>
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
    </div>
  );
}
