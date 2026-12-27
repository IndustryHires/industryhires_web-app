import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Timeline({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ol className={cn("ml-1.5 space-y-5 border-l-2 border-border pl-6", className)}>{children}</ol>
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
          "absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-4 border-white",
          active ? "bg-(--ink)" : "bg-border-strong",
        )}
      />
      <div className="font-medium">{title}</div>
      {timestamp && (
        <time data-visual-mask className="text-sm text-muted-fg tabular-nums">
          {timestamp}
        </time>
      )}
      {description && (
        <div className="mt-1 text-sm whitespace-pre-line text-text-secondary">{description}</div>
      )}
    </li>
  );
}
