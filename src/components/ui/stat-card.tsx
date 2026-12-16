import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  hint,
  href,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  tone?: "neutral" | "accent" | "trust" | "warn";
  icon?: ReactNode;
}) {
  const toneColor =
    tone === "accent"
      ? "text-accent"
      : tone === "trust"
        ? "text-trust"
        : tone === "warn"
          ? "text-warn"
          : "text-text";

  const inner = (
    <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-border-strong">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-fg">{label}</span>
        {icon ? (
          <span className="text-muted-fg">{icon}</span>
        ) : href ? (
          <ArrowUpRight size={15} className="text-muted-fg" aria-hidden="true" />
        ) : null}
      </div>
      <div className="mt-3">
        <p className={cn("font-display text-2xl font-bold tabular-nums", toneColor)}>
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-muted-fg">{hint}</p>}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}
