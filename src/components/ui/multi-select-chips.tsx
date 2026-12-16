"use client";

import { Check } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { TaxonomyItem } from "@/lib/api/types";

export function MultiSelectChips({
  items,
  selectedIds,
  onChange,
  emptyLabel = "No options available",
  ariaLabel,
}: {
  items: TaxonomyItem[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
  emptyLabel?: string;
  ariaLabel: string;
}) {
  if (items.length === 0) {
    return <p className="text-xs text-muted-fg">{emptyLabel}</p>;
  }

  function toggle(id: string) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-2"
    >
      {items.map((item) => {
        const active = selectedIds.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(item.id)}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
              active
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text",
            )}
          >
            {active && <Check size={12} weight="bold" aria-hidden="true" />}
            {item.name}
          </button>
        );
      })}
    </div>
  );
}
