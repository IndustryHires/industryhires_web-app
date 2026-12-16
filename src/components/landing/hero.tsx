"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  MagnifyingGlass,
  MapPin,
  SquaresFour,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { TaxonomyItem } from "@/lib/api/types";

const quickFunctions = [
  "Process Engineering",
  "EHS & Safety",
  "QA/QC",
  "Instrumentation",
  "Maintenance",
];

export function Hero({
  locations = [],
  departments = [],
}: {
  locations?: TaxonomyItem[];
  departments?: TaxonomyItem[];
}) {
  const router = useRouter();
  const [designation, setDesignation] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [locationId, setLocationId] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (designation.trim()) qs.set("designation", designation.trim());
    if (departmentId) qs.set("departmentId", departmentId);
    if (locationId) qs.set("locationId", locationId);
    const tail = qs.toString() ? `?${qs.toString()}` : "";
    router.push(`/jobs${tail}`);
  }

  return (
    <section className="bg-canvas pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pt-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* 8 / 4 Asymmetric Editorial Masthead */}
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
              Gujarat Industrial Hiring Ledger
            </p>
            <h1 className="mt-3 font-display text-balance text-4xl leading-[1.04] text-text sm:text-5xl lg:text-[58px]">
              Industrial Jobs. More Opportunities Near You.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Connecting process engineers, EHS officers, QA/QC chemists, and
              plant leaders across Ankleshwar, Panoli, Jhagadia, and Dahej with
              verified employers through operations review and explicit candidate
              consent.
            </p>
          </div>

          {/* 4-Col Corridor Scope Ledger */}
          <aside className="rounded-lg border border-border bg-surface p-5 lg:col-span-4">
            <div className="border-b border-border pb-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-muted-fg">
                Active Corridors
              </p>
              <p className="mt-1.5 text-sm font-medium text-text">
                Ankleshwar · Panoli · Jhagadia · Dahej
              </p>
            </div>
            <div className="pt-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-muted-fg">
                Operating Standard
              </p>
              <p className="mt-1.5 text-sm text-text-secondary">
                Verified employers · Consent-gated applying · Admin-released
                shortlists
              </p>
            </div>
          </aside>
        </div>

        {/* Floating Chalk Search Console */}
        <form
          onSubmit={handleSearch}
          className="mt-8 flex flex-col gap-2 rounded-[10px] border border-border-strong bg-elevated p-2 shadow-card sm:flex-row sm:items-center"
          role="search"
          aria-label="Quick job search"
        >
          <div className="relative flex-1">
            <Briefcase
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-fg"
              aria-hidden="true"
            />
            <label htmlFor="hero-search-designation" className="sr-only">
              Designation
            </label>
            <input
              id="hero-search-designation"
              type="search"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Designation, e.g. Shift Supervisor"
              className="min-h-11 w-full rounded-md border border-transparent bg-transparent pl-10 pr-3 text-base text-text placeholder:text-muted-fg focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          <div className="hidden h-7 w-px bg-border sm:block" aria-hidden="true" />

          {departments.length > 0 && (
            <>
              <div className="relative sm:w-52">
                <SquaresFour
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg"
                  aria-hidden="true"
                />
                <label htmlFor="hero-search-department" className="sr-only">
                  Department
                </label>
                <select
                  id="hero-search-department"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="min-h-11 w-full rounded-md border border-border bg-surface pl-8 pr-3 text-base text-text focus:border-accent focus:outline-none sm:border-transparent sm:bg-transparent sm:text-sm"
                >
                  <option value="">All departments</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="hidden h-7 w-px bg-border sm:block" aria-hidden="true" />
            </>
          )}

          {locations.length > 0 && (
            <div className="relative sm:w-52">
              <MapPin
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg"
                aria-hidden="true"
              />
              <label htmlFor="hero-search-belt" className="sr-only">
                Location
              </label>
              <select
                id="hero-search-belt"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border bg-surface pl-8 pr-3 text-base text-text focus:border-accent focus:outline-none sm:border-transparent sm:bg-transparent sm:text-sm"
              >
                <option value="">All locations</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <Button type="submit" size="lg" className="sm:shrink-0">
            <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
            Search jobs
          </Button>
        </form>

        {/* Quick Function Filters */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-fg">
          <span className="font-semibold text-text-secondary">Quick filters:</span>
          {quickFunctions.map((fn) => (
            <Link
              key={fn}
              href={`/jobs?q=${encodeURIComponent(fn)}`}
              className="rounded-md px-2 py-1 text-text-secondary transition-colors hover:bg-subtle hover:text-accent"
            >
              {fn}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
