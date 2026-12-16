"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { images } from "@/lib/images";
import type { TaxonomyItem } from "@/lib/api/types";
import { cn } from "@/lib/cn";

type CorridorKey = keyof typeof images.corridors;

const CORRIDORS: Array<{
  key: CorridorKey;
  code: string;
  name: string;
  match: string;
  sectors: string;
  alt: string;
}> = [
  {
    key: "ankleshwar",
    code: "01",
    name: "Ankleshwar GIDC",
    match: "ankleshwar",
    sectors: "Specialty Chemicals, APIs, Batch Production, EHS",
    alt: "Industrial processing facilities along the Ankleshwar GIDC specialty chemical estate",
  },
  {
    key: "panoli",
    code: "02",
    name: "Panoli GIDC",
    match: "panoli",
    sectors: "Chemical Intermediates, Agrochemicals, Instrumentation",
    alt: "Chemical intermediates and utilities infrastructure at Panoli GIDC, Gujarat",
  },
  {
    key: "jhagadia",
    code: "03",
    name: "Jhagadia GIDC",
    match: "jhagadia",
    sectors: "Polymers, Pigments, Process Engineering, QA/QC",
    alt: "Polymer and pigment manufacturing units in Jhagadia industrial estate",
  },
  {
    key: "dahej",
    code: "04",
    name: "Dahej PCPIR",
    match: "dahej",
    sectors: "Petrochemicals, Port Terminals, Continuous Plants",
    alt: "Petrochemical processing complex in the Dahej PCPIR corridor",
  },
];

export function CorridorSection({
  locations = [],
}: {
  locations?: TaxonomyItem[];
}) {
  const [activeKey, setActiveKey] = useState<CorridorKey>("ankleshwar");
  const active =
    CORRIDORS.find((c) => c.key === activeKey) ?? CORRIDORS[0];

  function resolveHref(match: string) {
    const found = locations.find((loc) =>
      loc.name.toLowerCase().includes(match),
    );
    return found
      ? `/jobs?locationId=${encodeURIComponent(found.id)}`
      : `/jobs?q=${encodeURIComponent(match)}`;
  }

  return (
    <section className="border-y border-border bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
              Active Industrial Corridors
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
              Industrial belts we serve
            </h2>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-accent-hover"
          >
            Browse all open roles
            <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 6 / 6 Plate + Interactive Ruled Corridor Ledger */}
        <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
          <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-canvas lg:col-span-6">
            <div className="aspect-[16/10] w-full">
              <Image
                src={images.corridors[active.key]}
                alt={active.alt}
                width={640}
                height={400}
                loading="eager"
                className="h-full w-full object-cover transition-opacity duration-200"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-3 text-xs">
              <span className="font-semibold text-text">{active.name}</span>
              <span className="text-muted-fg">{active.sectors}</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between lg:col-span-6">
            <ul className="divide-y divide-border border-y border-border">
              {CORRIDORS.map((corridor) => {
                const isSelected = corridor.key === activeKey;
                return (
                  <li key={corridor.key}>
                    <Link
                      href={resolveHref(corridor.match)}
                      onMouseEnter={() => setActiveKey(corridor.key)}
                      onFocus={() => setActiveKey(corridor.key)}
                      className={cn(
                        "group flex min-h-[76px] items-center justify-between gap-4 px-3 py-4 transition-colors",
                        isSelected
                          ? "bg-canvas/80"
                          : "hover:bg-canvas/50",
                      )}
                    >
                      <div className="flex min-w-0 items-baseline gap-4">
                        <span
                          className={cn(
                            "font-mono-code text-xs tabular-nums",
                            isSelected ? "text-accent" : "text-muted-fg",
                          )}
                        >
                          {corridor.code}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-base font-semibold transition-colors",
                              isSelected
                                ? "text-accent"
                                : "text-text group-hover:text-accent",
                            )}
                          >
                            {corridor.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-fg">
                            {corridor.sectors}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                        className={cn(
                          "shrink-0 transition-transform group-hover:translate-x-0.5",
                          isSelected ? "text-accent" : "text-muted-fg",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted-fg">
              Select any industrial estate to filter published roles moderated by
              IndustryHires.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
