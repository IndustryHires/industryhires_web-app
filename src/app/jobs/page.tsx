"use client";

import Link from "next/link";
import { MapPin } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { Field, TextInput, TextSelect } from "@/components/ui/field";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { ApiError } from "@/lib/api/client";
import { listPublicJobs } from "@/lib/api/jobs";
import { fetchTaxonomies } from "@/lib/api/taxonomy";
import type { PublicJob, TaxonomyBundle } from "@/lib/api/types";
import { jobExperienceLabel, jobLocationLabel } from "@/lib/jobs-format";

export default function JobsPage() {
  const [q, setQ] = useState("");
  const [locationId, setLocationId] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [tax, setTax] = useState<TaxonomyBundle | null>(null);
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchTaxonomies(controller.signal)
      .then(setTax)
      .catch(() => {
        /* filters optional */
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setError(null);
    const handle = setTimeout(() => {
      listPublicJobs(
        {
          page: 1,
          limit: 50,
          q: q.trim() || undefined,
          locationId: locationId || undefined,
          industryId: industryId || undefined,
          departmentId: departmentId || undefined,
        },
        controller.signal,
      )
        .then((res) => {
          setJobs(res.data);
          setStatus("ok");
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setStatus("error");
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not load openings from the API.",
          );
        });
    }, 200);
    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [q, locationId, industryId, departmentId, reload]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b-2 border-ink pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mute">
            Public board
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">Open roles</h1>
          <p className="mt-2 max-w-2xl text-mute">
            Published plant jobs across Gujarat’s chemical belts. Applications are screened by
            IndustryHires before an employer sees them.
          </p>
        </div>

        <form
          className="mt-8 grid gap-3 rounded-[4px] border-2 border-ink bg-paper-elevated p-4 shadow-hard-sm sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <Field label="Search" htmlFor="q">
            <TextInput
              id="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, plant, skill…"
            />
          </Field>
          <Field label="Location" htmlFor="location">
            <TextSelect
              id="location"
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
            >
              <option value="">All belts</option>
              {tax?.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Industry" htmlFor="industry">
            <TextSelect
              id="industry"
              value={industryId}
              onChange={(e) => setIndustryId(e.target.value)}
            >
              <option value="">All industries</option>
              {tax?.industries.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Department" htmlFor="department">
            <TextSelect
              id="department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
            >
              <option value="">All departments</option>
              {tax?.departments.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </TextSelect>
          </Field>
        </form>

        <div className="mt-8" aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" ? <ListSkeleton rows={5} /> : null}
          {status === "error" ? (
            <ErrorPanel
              body={error ?? "Could not load openings."}
              onRetry={() => setReload((n) => n + 1)}
            />
          ) : null}
          {status === "ok" && jobs.length === 0 ? (
            <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-8">
              <h2 className="font-display text-2xl font-bold">No published roles yet</h2>
              <p className="mt-2 text-mute">
                The API seed has locations and an admin account, but jobs appear after an employer
                posts and admin publishes them.
              </p>
            </div>
          ) : null}
          {status === "ok" && jobs.length > 0 ? (
            <>
              <p className="mb-4 text-sm text-mute">
                {jobs.length} role{jobs.length === 1 ? "" : "s"}
              </p>
              <ul className="grid gap-3">
                {jobs.map((job) => (
                  <li key={job.id}>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="block rounded-[4px] border-2 border-ink bg-paper-elevated p-5 shadow-hard-sm transition-[box-shadow] duration-[var(--motion-fast)] hover:shadow-hard"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mute">
                            {job.industry?.name ?? "Industry"} ·{" "}
                            {job.department?.name ?? "Department"}
                          </p>
                          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">
                            {job.title}
                          </h2>
                          <p className="mt-1 text-sm font-medium">
                            {job.organization?.name ?? "Organisation"}
                          </p>
                        </div>
                        {job.organization?.verificationStatus === "VERIFIED" ? (
                          <StatusBadge tone="trust">Verified employer</StatusBadge>
                        ) : null}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mute">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} weight="bold" aria-hidden />
                          {jobLocationLabel(job)}
                        </span>
                        <span>{jobExperienceLabel(job)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </main>
    </>
  );
}
