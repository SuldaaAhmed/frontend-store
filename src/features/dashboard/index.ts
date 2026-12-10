
export { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
export { SummaryCards } from "@/features/dashboard/components/summary-cards";
export { InventorySummary } from "@/features/dashboard/components/inventory-summary";
export { LowStockWidget, OutOfStockWidget } from "@/features/dashboard/components/low-stock-widget";
export { RecentActivities } from "@/features/dashboard/components/recent-activities";
export { RecentStockInWidget, RecentStockOutWidget } from "@/features/dashboard/components/recent-movements";

export {
  useDashboardSummary,
  useInventorySummary,
  useLowStockWidget,
  useOutOfStockWidget,
  useRecentActivities,
  dashboardKeys,
} from "@/features/dashboard/hooks/use-dashboard";

export type {
  DashboardSummary,
  DashboardSummaryParams,
  DashboardTrends,
  InventorySummaryPoint,
  InventorySummaryResponse,
  LowStockItem,
  OutOfStockItem,
  RecentActivity,
} from "@/features/dashboard/types/dashboard.types";
