import Link from "next/link";
import { MapPin, ShieldCheck, CheckCircle, LockKey } from "@phosphor-icons/react/dist/ssr";
import type { TaxonomyItem } from "@/lib/api/types";

const fallbackBelts = ["Ankleshwar", "Panoli", "Jhagadia", "Dahej"];

export function TrustStrip({ locations = [] }: { locations?: TaxonomyItem[] }) {
  return (
    <section className="border-b border-border bg-canvas">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-fg">
              Active Industrial Corridors
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {locations.length > 0
                ? locations.slice(0, 6).map((loc) => (
                    <Link
                      key={loc.id}
                      href={`/jobs?locationId=${encodeURIComponent(loc.id)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
                    >
                      <MapPin size={13} weight="fill" className="text-accent" aria-hidden="true" />
                      {loc.name} GIDC
                    </Link>
                  ))
                : fallbackBelts.map((belt) => (
                    <Link
                      key={belt}
                      href={`/jobs?q=${encodeURIComponent(belt)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
                    >
                      <MapPin size={13} weight="fill" className="text-accent" aria-hidden="true" />
                      {belt} GIDC
                    </Link>
                  ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5">
              <ShieldCheck size={18} weight="duotone" className="shrink-0 text-trust" aria-hidden="true" />
              <span className="text-xs font-medium text-text-secondary">
                100% verified employers
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5">
              <CheckCircle size={18} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
              <span className="text-xs font-medium text-text-secondary">
                Admin-screened shortlists
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5">
              <LockKey size={18} weight="duotone" className="shrink-0 text-accent" aria-hidden="true" />
              <span className="text-xs font-medium text-text-secondary">
                Consent-gated CV release
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
