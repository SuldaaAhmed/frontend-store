
import type { ProductUnit, ActivityAction } from "@/lib/constants";

export interface DashboardSummary {
  totalProducts: number;
  totalCustomers: number;
  inventoryUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalStockOuts: number;
}

export interface LowStockItem {
  productId: string;
  name: string;
  quantity: number;
  minStockLevel: number;
  unit: ProductUnit;
  category?: string | null;
}

export type OutOfStockItem = LowStockItem;

export interface DashboardSummaryParams {
  days?: number;
}

export interface DashboardTrends {
  products: number;
  customers: number;
  stockIn: number;
  stockOut: number;
  deliveries: number;
}

export interface InventorySummaryPoint {
  date: string;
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

export interface RecentActivity {
  id: string;
  action: ActivityAction;
  entity: string;
  entityId?: string | null;
  description: string;
  userName?: string | null;
  createdAt: string;
}
