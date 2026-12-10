
"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiQuery } from "@/hooks/use-api";
import { dashboardService } from "@/services/dashboard.service";
import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type {
  InventorySummaryResponse,
  RecentActivity,
} from "@/features/dashboard/types/dashboard.types";
import type { ApiResponse } from "@/types/api.types";

export const dashboardKeys = {
  all: ["dashboard"] as const,

  summary: () => ["dashboard", "summary"] as const,

  inventorySummary: (days: number) =>
    ["dashboard", "inventory-summary", days] as const,

  lowStock: (limit: number) =>
    ["dashboard", "low-stock", limit] as const,

  outOfStock: (limit: number) =>
    ["dashboard", "out-of-stock", limit] as const,

  recentActivities: (limit: number) =>
    ["dashboard", "recent-activities", limit] as const,
};

export function useDashboardSummary() {
  return useApiQuery(
    dashboardKeys.summary(),
    () => dashboardService.summary(),
    { staleTime: QUERY_STALE_TIME_LONG },
  );
}

export function useLowStockWidget(limit = 5) {
  return useApiQuery(
    dashboardKeys.lowStock(limit),
    () => dashboardService.lowStock(limit),
  );
}

export function useOutOfStockWidget(limit = 5) {
  return useApiQuery(
    dashboardKeys.outOfStock(limit),
    () => dashboardService.outOfStock(limit),
  );
}

/**
 * Kept for existing dashboard component exports.
 * Disabled because the dashboard does not currently display this chart.
 */
export function useInventorySummary(days = 14) {
  return useApiQuery(
    dashboardKeys.inventorySummary(days),
    async () => {
      const response =
        await apiClient.get<ApiResponse<InventorySummaryResponse>>(
          API_ENDPOINTS.DASHBOARD.INVENTORY_SUMMARY,
          { params: { days } },
        );

      return unwrap(response);
    },
    { enabled: false },
  );
}

export function useRecentActivities(limit = 8) {
  return useApiQuery(
    dashboardKeys.recentActivities(limit),
    async () => {
      const response =
        await apiClient.get<ApiResponse<{ id: string; action: string; module: string; description: string; createdAt: string; user?: { name: string } | null }[]>>(
          API_ENDPOINTS.ACTIVITY_LOGS.LIST,
          { params: { limit } },
        );

      return unwrap(response).map((row): RecentActivity => ({
        id: row.id,
        action: row.action.toLowerCase() as RecentActivity["action"],
        entity: row.module.toLowerCase(),
        description: row.description,
        userName: row.user?.name,
        createdAt: row.createdAt,
      }));
    },
  );
}
