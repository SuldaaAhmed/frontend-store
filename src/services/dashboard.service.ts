import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type {
  DashboardSummary,
  DashboardSummaryParams,
  InventorySummaryResponse,
  LowStockItem,
  OutOfStockItem,
  RecentActivity,
} from "@/features/dashboard/types/dashboard.types";

export const dashboardService = {
  async summary(params?: DashboardSummaryParams): Promise<DashboardSummary> {
    return unwrap(
      await apiClient.get<ApiResponse<DashboardSummary>>(API_ENDPOINTS.DASHBOARD.SUMMARY, { params }),
    );
  },

  async inventorySummary(days = 14): Promise<InventorySummaryResponse> {
    return unwrap(
      await apiClient.get<ApiResponse<InventorySummaryResponse>>(API_ENDPOINTS.DASHBOARD.INVENTORY_SUMMARY, {
        params: { days },
      }),
    );
  },

  async lowStock(limit = 5): Promise<LowStockItem[]> {
    return unwrap(
      await apiClient.get<ApiResponse<LowStockItem[]>>(API_ENDPOINTS.DASHBOARD.LOW_STOCK, { params: { limit } }),
    );
  },

  async outOfStock(limit = 5): Promise<OutOfStockItem[]> {
    return unwrap(
      await apiClient.get<ApiResponse<OutOfStockItem[]>>(API_ENDPOINTS.DASHBOARD.OUT_OF_STOCK, {
        params: { limit },
      }),
    );
  },

  async recentActivities(limit = 8): Promise<RecentActivity[]> {
    return unwrap(
      await apiClient.get<ApiResponse<RecentActivity[]>>(API_ENDPOINTS.DASHBOARD.RECENT_ACTIVITIES, {
        params: { limit },
      }),
    );
  },
};
