import type { ListParams } from "@/types/pagination.types";
import type { ActivityAction } from "@/lib/constants";

export interface ActivityLog {
  id: string;
  userId?: string | null;
  userName?: string | null;
  action: ActivityAction;
  entity: string;
  entityId?: string | null;
  description: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
}

export interface ActivityLogListParams extends ListParams {
  action?: ActivityAction;
  entity?: string;
  userId?: string;
}
