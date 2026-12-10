import type { BaseEntity } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { NotificationType } from "@/lib/constants";

export interface AppNotification extends BaseEntity {
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string | null;
  actor?: string | null;
}

export interface NotificationListParams extends ListParams {
  read?: boolean;
  type?: NotificationType;
}

export interface UnreadCountResponse {
  unreadCount: number;
}
