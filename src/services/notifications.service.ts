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

type Row = Omit<AppNotification, "type" | "read" | "updatedAt"> & { type: string; isRead: boolean; readAt?: string };
function mapNotification(row: Row): AppNotification {
  const type = row.type === "STOCK_VERIFICATION" ? "verification" : row.type.toLowerCase();
  return { ...row, type: type as AppNotification["type"], read: row.isRead, updatedAt: row.readAt ?? row.createdAt };
}

export const notificationsService = {
  async list(params?: NotificationListParams): Promise<PaginatedResponse<AppNotification>> {
    const response = await apiClient.get<ApiListResponse<Row>>(
      API_ENDPOINTS.NOTIFICATIONS.LIST,
      { params: { ...params, type: params?.type === "verification" ? "stock_verification" : params?.type } },
    );
    const page = toPaginated(response);
    return { ...page, data: page.data.map(mapNotification) };
  },

  async unreadCount(): Promise<number> {
  const response = await apiClient.get<ApiResponse<UnreadCountResponse>>(
    API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT,
  );

  return unwrap(response).unreadCount;
},

  async markRead(id: ID): Promise<AppNotification> {
    return mapNotification(unwrap(
      await apiClient.patch<ApiResponse<Row>>(API_ENDPOINTS.NOTIFICATIONS.READ(id)),
    ));
  },

  async markAllRead(): Promise<void> {
    await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.READ_ALL);
  },
};
