"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { useAuth } from "@/providers/auth-provider";
import { notificationsService } from "@/services/notifications.service";
import type { ID } from "@/types/common.types";
import type { NotificationListParams } from "@/features/notifications/types/notification.types";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => ["notifications", "list"] as const,
  list: (params: NotificationListParams) => ["notifications", "list", params] as const,
  unread: () => ["notifications", "unread-count"] as const,
  detail: (id: ID) => ["notifications", "detail", id] as const,
};

export function useNotifications(params: NotificationListParams, enabled = true) {
  return usePaginatedList(notificationKeys.list(params), () => notificationsService.list(params), enabled);
}

/** Polls the unread badge every minute. */
export function useUnreadCount(): { data: number | undefined; isLoading: boolean } {
  const { isAuthenticated } = useAuth();
  const query = useApiQuery(
    notificationKeys.unread(),
    () => notificationsService.unreadCount(),
    { enabled: isAuthenticated, refetchInterval: 60_000, staleTime: 15_000 },
  );
  return { data: query.data, isLoading: query.isLoading };
}

export function useMarkNotificationRead() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => notificationsService.markRead(id).then(() => undefined),
    invalidate: [notificationKeys.lists(), notificationKeys.unread()],
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: notificationKeys.unread() });
    },
  });
}

export { QUERY_STALE_TIME_LONG };
