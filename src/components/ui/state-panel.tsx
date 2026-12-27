import type { ReactNode } from "react";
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
    <div className={cn("panel flex flex-col items-start p-6 sm:p-8", className)}>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1.5 max-w-[52ch] text-text-secondary">{body}</p>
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
    <div role="alert" className={cn("rounded-xl bg-danger-soft p-6", className)}>
      <h3 className="text-xl font-bold text-danger">{title}</h3>
      <p className="mt-1 max-w-[60ch] text-text">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 text-sm font-bold transition-colors hover:bg-(--ink) hover:text-white"
        >
          Try again
        </button>
      )}
    </div>
  );
}

const bar = "animate-pulse rounded-full bg-(--bg-canvas)";

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="panel p-6">
          <div className={cn(bar, "h-5 w-2/5")} />
          <div className={cn(bar, "mt-3 h-4 w-3/5")} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="panel divide-y divide-border px-6" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className="grid gap-6 py-5"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className={cn(bar, "h-4")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="status" aria-label="Loading">
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="panel h-36 p-6">
          <div className={cn(bar, "h-5 w-3/4")} />
          <div className={cn(bar, "mt-3 h-4 w-1/2")} />
        </div>
      ))}
    </div>
  );
}
