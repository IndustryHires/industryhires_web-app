"use client";

import { useState } from "react";
import { Bell, CheckCircle } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listNotifications, markNotificationRead } from "@/lib/api/notifications";
import { formatDateTime } from "@/lib/jobs-format";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

export function NotificationBell({
  panelClassName,
}: {
  /** Extra classes for the slide-out panel, which renders outside the page layout. */
  panelClassName?: string;
} = {}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => listNotifications(signal),
  });

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          data-testid="notification-bell"
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-text-secondary transition-colors hover:border-border-strong hover:bg-subtle hover:text-text cursor-pointer"
        >
          <Bell size={17} weight="duotone" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-fg tabular-nums">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className={panelClassName}>
        <SheetHeader
          title="Notifications"
          description={
            unreadCount > 0
              ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
              : "All caught up"
          }
        />
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-lg border border-border bg-subtle"
                />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium text-text">No notifications yet</p>
              <p className="mt-1 text-xs text-muted-fg">
                Screening decisions, verification updates, and interview schedules appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {notifications.map((n) => {
                const unread = !n.readAt;
                return (
                  <li
                    key={n.id}
                    className={cn(
                      "rounded-lg border p-3.5 transition-colors",
                      unread
                        ? "border-accent/30 bg-accent-soft/40"
                        : "border-border bg-surface",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-text">{n.title}</p>
                      {unread && (
                        <button
                          type="button"
                          onClick={() => markRead.mutate(n.id)}
                          disabled={markRead.isPending}
                          className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-accent hover:bg-accent-soft cursor-pointer"
                        >
                          <CheckCircle size={13} aria-hidden="true" />
                          Mark read
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                      {n.body}
                    </p>
                    <time
                      data-visual-mask
                      className="mt-2 block text-[11px] text-muted-fg tabular-nums"
                    >
                      {formatDateTime(n.createdAt)}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
