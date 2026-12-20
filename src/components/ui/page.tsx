import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The top of a dashboard page: what it is, one line of help, and the main action. */
export function PageHeader({
  title,
  description,
  badge,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-2">
      <div className="min-w-0 max-w-[62ch]">
        <h1 className="display text-3xl text-balance break-words sm:text-4xl">{title}</h1>
        {description && <div className="mt-2 text-text-secondary">{description}</div>}
        {badge && <div className="mt-3 flex flex-wrap items-center gap-2">{badge}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  actions,
  className,
  children,
  id,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn("panel min-w-0 p-5 sm:p-7", className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            {title && <h2 className="text-xl font-bold">{title}</h2>}
            {description && (
              <div className="mt-1 max-w-[62ch] text-sm text-text-secondary">{description}</div>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export type Fact = {
  label: string;
  /** Empty values show as "Not given" so staff can see what is missing. */
  value?: ReactNode;
  wide?: boolean;
};

export function Facts({
  items,
  className,
  columns = 2,
}: {
  items: (Fact | false | null | undefined)[];
  className?: string;
  columns?: 1 | 2 | 3;
}) {
  const shown = items.filter((item): item is Fact => Boolean(item));
  return (
    <dl
      className={cn(
        "grid gap-x-5 gap-y-4 sm:gap-x-8",
        columns >= 2 && "grid-cols-2",
        columns === 3 && "xl:grid-cols-3",
        className,
      )}
    >
      {shown.map((item) => {
        const empty = item.value === null || item.value === undefined || item.value === "";
        return (
          <div key={item.label} className={cn("min-w-0", item.wide && "col-span-full")}>
            <dt className="text-sm text-muted-fg">{item.label}</dt>
            <dd
              className={cn(
                "break-words whitespace-pre-line",
                empty ? "text-muted-fg" : "font-medium",
              )}
            >
              {empty ? "Not given" : item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** A plain label, for skills and similar lists. */
export function Tags({ items, empty = "None given" }: { items: string[]; empty?: string }) {
  if (items.length === 0) return <p className="text-muted-fg">{empty}</p>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="rounded-full bg-(--bg-canvas) px-3.5 py-1 text-sm font-medium">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Notice({
  tone = "neutral",
  title,
  children,
  action,
  className,
}: {
  tone?: "neutral" | "warn" | "danger" | "trust" | "yellow";
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "bg-neutral-soft",
    warn: "bg-warn-soft",
    danger: "bg-danger-soft",
    trust: "bg-trust-soft",
    yellow: "bg-(--safety-yellow)",
  };
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-xl p-5 sm:px-7",
        tones[tone],
        className,
      )}
    >
      <div className="min-w-0 max-w-[70ch]">
        {title && <p className="text-lg font-bold">{title}</p>}
        {children && <div className="text-text">{children}</div>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

/** Pills for choosing one view of a list. */
export function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="min-h-11 shrink-0 cursor-pointer rounded-full bg-white px-4.5 text-sm font-bold transition-colors hover:bg-(--btn-quiet-hover) aria-pressed:bg-(--ink) aria-pressed:text-white"
        >
          {option.label}
          {option.count !== undefined && (
            <span className="ml-1.5 font-normal tabular-nums">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
