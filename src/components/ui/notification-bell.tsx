"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { ErrorPanel } from "@/components/ui/state-panel";
import { listNotifications, markNotificationRead } from "@/lib/api/notifications";
import type { NotificationDto, UserRole } from "@/lib/api/types";
import { formatDateTime } from "@/lib/jobs-format";
import { cn } from "@/lib/cn";

/** Where a notification leads for this kind of account, or null when there is nothing to open. */
export function notificationHref(n: NotificationDto, role?: UserRole): string | null {
  const id = (key: string) => {
    const value = n.meta?.[key];
    return typeof value === "string" && value ? value : null;
  };
  const applicationId = id("applicationId");
  const jobId = id("jobId");

  if (role === "CANDIDATE") {
    if (n.type === "PROFILE_REMINDER") return "/candidate/profile";
    if (applicationId) return `/candidate/applications/${applicationId}`;
    return jobId ? `/jobs/${jobId}` : null;
  }
  if (role === "ADMIN") {
    if (applicationId) return `/admin/screening/${applicationId}`;
    if (n.type === "ORG_VERIFICATION") return "/admin/organizations";
    return jobId ? "/admin/jobs" : null;
  }
  if (role) {
    if (applicationId) return `/org/applications/${applicationId}`;
    if (n.type === "ORG_VERIFICATION") return "/org/verification";
    return jobId ? `/org/jobs/${jobId}` : null;
  }
  return null;
}

export function useNotifications() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => listNotifications(signal),
  });
  const markRead = useMutation({
    mutationFn: (ids: string[]) => Promise.all(ids.map(markNotificationRead)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
  return { query, markRead };
}

export function NotificationItem({
  notification: n,
  role,
  onRead,
  onOpen,
}: {
  notification: NotificationDto;
  role?: UserRole;
  onRead: (id: string) => void;
  onOpen?: () => void;
}) {
  const href = notificationHref(n, role);
  const unread = !n.readAt;
  return (
    <div className="flex gap-3 py-4">
      <span
        aria-hidden="true"
        className={cn(
          "mt-2 h-2.5 w-2.5 shrink-0 rounded-full",
          unread ? "bg-(--safety-yellow) ring-1 ring-(--ink)" : "bg-border",
        )}
      />
      <div className="min-w-0 flex-1">
        {href ? (
          <Link
            href={href}
            className="font-bold underline-offset-4 hover:underline"
            onClick={() => {
              if (unread) onRead(n.id);
              onOpen?.();
            }}
          >
            {n.title}
          </Link>
        ) : (
          <p className="font-bold">{n.title}</p>
        )}
        <p className="text-sm text-text-secondary">{n.body}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 text-sm">
          <time data-visual-mask className="text-muted-fg tabular-nums">
            {formatDateTime(n.createdAt)}
          </time>
          {unread && (
            <button
              type="button"
              onClick={() => onRead(n.id)}
              className="link min-h-8 cursor-pointer"
            >
              Mark as read
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { query, markRead } = useNotifications();

  const notifications = query.data ?? [];
  const unread = notifications.filter((n) => !n.readAt);
  const badge = unread.length > 9 ? "9+" : String(unread.length);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          data-testid="notification-bell"
          aria-label={unread.length > 0 ? `${badge} unread notifications` : "Notifications"}
          className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white transition-colors hover:bg-(--btn-quiet-hover)"
        >
          <Bell size={21} aria-hidden="true" />
          {unread.length > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--safety-yellow) px-1 text-[13px] leading-none font-bold tabular-nums"
            >
              {badge}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader
          title="Notifications"
          description={unread.length > 0 ? `${unread.length} unread` : "You have read everything"}
        />
        {unread.length > 1 && (
          <div className="px-5 pb-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={markRead.isPending}
              onClick={() => markRead.mutate(unread.map((n) => n.id))}
            >
              Mark all as read
            </Button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {query.isLoading ? (
            <div className="space-y-3" role="status" aria-label="Loading">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-(--bg-canvas)" />
              ))}
            </div>
          ) : query.isError ? (
            <ErrorPanel
              title="Could not load notifications"
              message="Check your connection and try again."
              onRetry={() => query.refetch()}
            />
          ) : notifications.length === 0 ? (
            <p className="text-text-secondary">
              Nothing yet. We will tell you here when something changes.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li key={n.id}>
                  <NotificationItem
                    notification={n}
                    role={user?.role}
                    onRead={(id) => markRead.mutate([id])}
                    onOpen={() => setOpen(false)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
