"use client";

import { WarningCircle, Tray } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export function EmptyPanel({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[4px] border-2 border-ink bg-paper-elevated p-8 shadow-hard sm:p-10">
      <Tray size={28} weight="bold" aria-hidden />
      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-md text-mute">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorPanel({
  title = "Something went wrong",
  body,
  onRetry,
}: {
  title?: string;
  body: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[4px] border-2 border-danger bg-paper-elevated p-8 shadow-hard sm:p-10"
    >
      <WarningCircle size={28} weight="bold" className="text-danger" aria-hidden />
      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-md text-mute">{body}</p>
      {onRetry ? (
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="grid gap-3" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="h-24 rounded-[4px] border-2 border-mist bg-paper-elevated p-4"
        >
          <div className="h-3 w-24 animate-pulse rounded-[4px] bg-mist" />
          <div className="mt-3 h-5 w-2/3 animate-pulse rounded-[4px] bg-mist" />
          <div className="mt-2 h-4 w-40 animate-pulse rounded-[4px] bg-mist" />
        </li>
      ))}
    </ul>
  );
}
