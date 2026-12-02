import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  AppNotification,
  NotificationListParams,
  UnreadCountResponse,
} from "@/features/notifications/types/notification.types";

export const notificationsService = {
  async list(params?: NotificationListParams): Promise<PaginatedResponse<AppNotification>> {
    const response = await apiClient.get<ApiListResponse<AppNotification>>(
      API_ENDPOINTS.NOTIFICATIONS.LIST,
      { params },
    );
    return toPaginated(response);
  },

  async unreadCount(): Promise<number> {
    const response = await apiClient.get<ApiResponse<UnreadCountResponse>>(
      API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT,
    );
    return unwrap(response).count;
  },

  async markRead(id: ID): Promise<AppNotification> {
    return unwrap(
      await apiClient.patch<ApiResponse<AppNotification>>(API_ENDPOINTS.NOTIFICATIONS.READ(id)),
    );
  },

  async markAllRead(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.READ_ALL);
  },
};
