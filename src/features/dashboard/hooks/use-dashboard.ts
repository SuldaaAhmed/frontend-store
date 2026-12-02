"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiQuery } from "@/hooks/use-api";
import { dashboardService } from "@/services/dashboard.service";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: () => ["dashboard", "summary"] as const,
  inventorySummary: (days: number) => ["dashboard", "inventory-summary", days] as const,
  lowStock: (limit: number) => ["dashboard", "low-stock", limit] as const,
  outOfStock: (limit: number) => ["dashboard", "out-of-stock", limit] as const,
  recentActivities: (limit: number) => ["dashboard", "recent-activities", limit] as const,
};

export function useDashboardSummary() {
  return useApiQuery(dashboardKeys.summary(), () => dashboardService.summary(), {
    staleTime: QUERY_STALE_TIME_LONG,
  });
}

export function useInventorySummary(days = 14) {
  return useApiQuery(dashboardKeys.inventorySummary(days), () => dashboardService.inventorySummary(days));
}

export function useLowStockWidget(limit = 5) {
  return useApiQuery(dashboardKeys.lowStock(limit), () => dashboardService.lowStock(limit));
}

export function useOutOfStockWidget(limit = 5) {
  return useApiQuery(dashboardKeys.outOfStock(limit), () => dashboardService.outOfStock(limit));
}

export function useRecentActivities(limit = 8) {
  return useApiQuery(dashboardKeys.recentActivities(limit), () => dashboardService.recentActivities(limit));
}
