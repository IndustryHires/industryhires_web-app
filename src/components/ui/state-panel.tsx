import type { ReactNode } from "react";
import { WarningCircle, Tray } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

export function EmptyPanel({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-start rounded-xl border border-dashed border-border-strong bg-surface p-8",
        className,
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-subtle text-muted-fg">
        <Tray size={20} weight="duotone" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-text">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-fg">
        {body}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorPanel({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border border-danger/30 bg-danger-soft/60 p-6",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <WarningCircle
          size={20}
          weight="fill"
          className="mt-0.5 shrink-0 text-danger"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-sm font-semibold text-text">
            {title}
          </h3>
          <p className="mt-1 text-sm text-text-secondary">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-9 items-center rounded-md border border-danger/40 bg-surface px-3.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-white cursor-pointer"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading list">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-surface p-5 shadow-card"
        >
          <div className="h-4 w-2/5 animate-pulse rounded bg-subtle" />
          <div className="mt-3 h-3 w-3/5 animate-pulse rounded bg-subtle" />
          <div className="mt-4 flex gap-2">
            <div className="h-5 w-20 animate-pulse rounded-full bg-subtle" />
            <div className="h-5 w-24 animate-pulse rounded-full bg-subtle" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-surface"
      aria-busy="true"
      aria-label="Loading table"
    >
      <div className="border-b border-border bg-subtle/60 px-5 py-3">
        <div className="h-3.5 w-48 animate-pulse rounded bg-border/60" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid gap-4 px-5 py-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, c) => (
              <div key={c} className="h-3.5 animate-pulse rounded bg-subtle" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2"
      aria-busy="true"
      aria-label="Loading cards"
    >
      {Array.from({ length: cards }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-surface p-6 shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-3.5 w-28 animate-pulse rounded bg-subtle" />
            <div className="h-5 w-16 animate-pulse rounded-full bg-subtle" />
          </div>
          <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-subtle" />
          <div className="mt-3 h-3.5 w-1/2 animate-pulse rounded bg-subtle" />
        </div>
      ))}
    </div>
  );
}
