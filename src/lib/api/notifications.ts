import { apiData } from "@/lib/api/client";
import type { NotificationDto } from "@/lib/api/types";

export async function listNotifications(signal?: AbortSignal) {
  return apiData<NotificationDto[]>("/notifications", { auth: true, signal });
}

export async function markNotificationRead(notificationId: string) {
  return apiData<{ message?: string }>(`/notifications/${notificationId}/read`, {
    method: "POST",
    auth: true,
  });
}
