import { CardGridSkeleton, TableSkeleton } from "@/components/ui/state-panel";

export function HomeFeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading homepage listings">
      <section className="bg-canvas py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <div className="h-3 w-28 animate-pulse rounded bg-subtle" />
              <div className="h-9 w-64 max-w-full animate-pulse rounded-lg bg-subtle" />
              <div className="h-3.5 w-80 max-w-full animate-pulse rounded bg-subtle" />
            </div>
            <div className="h-10 w-36 animate-pulse rounded-md bg-subtle" />
          </div>
          <div className="mt-8">
            <TableSkeleton rows={5} cols={4} />
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-canvas py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-3">
            <div className="h-3 w-24 animate-pulse rounded bg-subtle" />
            <div className="h-9 w-72 max-w-full animate-pulse rounded-lg bg-subtle" />
          </div>
          <CardGridSkeleton cards={4} />
        </div>
      </section>
    </div>
  );
}
