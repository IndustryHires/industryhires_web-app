import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { TaxonomyItem } from "@/lib/api/types";

const MAX_CHIPS = 14;

type Group = {
  title: string;
  param: "departmentId" | "locationId" | "industryId";
  items: TaxonomyItem[];
};

export function BrowseJobs({
  departments,
  locations,
  industries,
}: {
  departments: TaxonomyItem[];
  locations: TaxonomyItem[];
  industries: TaxonomyItem[];
}) {
  const groups: Group[] = [
    { title: "Jobs by Department", param: "departmentId", items: departments },
    { title: "Jobs by Location", param: "locationId", items: locations },
    { title: "Jobs by Industry", param: "industryId", items: industries },
  ];

  return (
    <section className="border-t border-border bg-canvas py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.07em] text-accent">
          Browse Openings
        </p>
        <h2 className="mt-2 font-display text-3xl leading-[1.12] text-text sm:text-4xl">
          Find industrial jobs your way
        </h2>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group.param}
              className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-card"
            >
              <h3 className="font-display text-xl text-text">{group.title}</h3>
              {group.items.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.slice(0, MAX_CHIPS).map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/jobs?${group.param}=${encodeURIComponent(item.id)}`}
                        className="inline-flex min-h-8 items-center rounded-full border border-border bg-canvas px-3 text-xs font-medium text-text-secondary transition-colors hover:border-accent hover:text-accent"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-fg">
                  Categories load as soon as the job board is reachable.
                </p>
              )}
              <Link
                href="/jobs"
                className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-accent transition-colors hover:text-accent-hover"
              >
                View all jobs
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
