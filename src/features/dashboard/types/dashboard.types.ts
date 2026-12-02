import type { ActivityAction } from "@/lib/constants";

export interface DashboardTrends {
  products: number;
  customers: number;
  stockIn: number;
  stockOut: number;
  deliveries: number;
}

export interface DashboardSummary {
  totalProducts: number;
  totalCustomers: number;
  lowStockCount: number;
  outOfStockCount: number;
  pendingDeliveries: number;
  inTransitDeliveries: number;
  pendingVerifications: number;
  pendingReservations: number;
  pendingAdjustments: number;
  stockInToday: number;
  stockOutToday: number;
  stockInValueToday: number;
  stockOutValueToday: number;
  inventoryValue: number;
  inventoryUnits: number;
  trends: DashboardTrends;
}

export interface InventorySummaryPoint {
  /** ISO date (start of day). */
  date: string;
  /** Short label for charts, e.g. "Mar 3". */
  label: string;
  stockIn: number;
  stockOut: number;
}

export interface InventorySummaryResponse {
  from: string;
  to: string;
  points: InventorySummaryPoint[];
  totalIn: number;
  totalOut: number;
}

export interface LowStockItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  minStockLevel: number;
  unit: string;
  category?: string | null;
}

export interface OutOfStockItem extends LowStockItem {
  lastStockOutAt?: string | null;
}

export interface RecentActivity {
  id: string;
  action: ActivityAction;
  entity: string;
  entityId?: string | null;
  description: string;
  userName?: string | null;
  createdAt: string;
}

export interface DashboardSummaryParams {
  days?: number;
}
