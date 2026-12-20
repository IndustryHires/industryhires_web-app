import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type DataColumn<T> = {
  key: string;
  header: string;
  align?: "left" | "right";
  className?: string;
  render: (row: T) => ReactNode;
};

/** A table on large screens, a list of cards on smaller ones. */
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
      <div className="panel hidden overflow-x-auto px-3 pb-3 lg:block">
        <table className="w-full border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-3.5 pb-3 pt-5 font-medium whitespace-nowrap text-muted-fg",
                    col.align === "right" && "text-right",
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-t border-border hover:bg-subtle">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-3.5 py-4 align-top",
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

      <ul className="grid gap-2 md:grid-cols-2 lg:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="panel min-w-0 p-5">
            {mobileCard(row)}
          </li>
        ))}
      </ul>
    </div>
  );
}
