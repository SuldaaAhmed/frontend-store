import { apiClient, toPaginated } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiListResponse } from "@/types/api.types";
import type {
  ActivityLog,
  ActivityLogListParams,
} from "@/features/activity-logs/types/activity-log.types";

export const activityLogsService = {
  async list(params?: ActivityLogListParams): Promise<PaginatedResponse<ActivityLog>> {
    const response = await apiClient.get<ApiListResponse<ActivityLog>>(
      API_ENDPOINTS.ACTIVITY_LOGS.LIST,
      { params },
    );
    return toPaginated(response);
  },
};
