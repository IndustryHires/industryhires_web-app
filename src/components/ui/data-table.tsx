import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type DataColumn<T> = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  render: (row: T) => ReactNode;
};

export function DataTable<T>({
  rows,
  rowKey,
  columns,
  mobileCard,
  caption,
  className,
}: {
  rows: T[];
  rowKey: (row: T) => string;
  columns: DataColumn<T>[];
  mobileCard: (row: T) => ReactNode;
  caption?: string;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      {/* Desktop Table (lg+) */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead>
              <tr className="border-b border-border bg-subtle/70">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-fg",
                      col.align === "right" && "text-right",
                      col.className,
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="transition-colors hover:bg-subtle/50"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "px-4 py-3.5 align-middle text-text",
                        col.align === "right" && "text-right",
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Card List (< lg) */}
      <ul className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <li
            key={rowKey(row)}
            className="rounded-xl border border-border bg-surface p-4 shadow-card"
          >
            {mobileCard(row)}
          </li>
        ))}
      </ul>
    </div>
  );
}
