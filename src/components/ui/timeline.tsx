import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Timeline({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ol className={cn("relative space-y-5 border-l border-border pl-5", className)}>
      {children}
    </ol>
  );
}

export function TimelineItem({
  title,
  timestamp,
  description,
  active = false,
}: {
  title: ReactNode;
  timestamp?: string;
  description?: ReactNode;
  active?: boolean;
}) {
  return (
    <li className="relative">
      <span
        aria-hidden="true"
        className={cn(
          "absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface",
          active ? "bg-accent" : "bg-border-strong",
        )}
      />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-sm font-medium text-text">{title}</div>
        {timestamp && (
          <time
            data-visual-mask
            className="text-xs text-muted-fg tabular-nums"
          >
            {timestamp}
          </time>
        )}
      </div>
      {description && (
        <div className="mt-1 text-xs leading-relaxed text-muted-fg">
          {description}
        </div>
      )}
    </li>
  );
}
