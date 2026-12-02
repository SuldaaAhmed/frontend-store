import type { BaseEntity } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { InventoryMovementType, InventoryStatus, ProductUnit } from "@/lib/constants";

/** Product projected onto its stock position. */
export interface InventoryItem extends BaseEntity {
  productId: string;
  name: string;
  categoryId: string;
  category?: string | null;
  unit: ProductUnit;
  quantity: number;
  minStockLevel: number;
  status: InventoryStatus;
  lastMovementAt?: string | null;
  /** Out of scope product fields — may be returned by the API, never rendered (spec p.2). */
  sku?: string | null;
  barcode?: string | null;
  reorderQuantity?: number;
  costPrice?: number;
  sellingPrice?: number;
  stockValue?: number;
  location?: string | null;
  supplier?: string | null;
}

export interface InventoryMovement extends BaseEntity {
  productId: string;
  productName: string;
  type: InventoryMovementType;
  /** Signed change (+ in, − out). */
  quantity: number;
  balanceAfter: number;
  reference?: string | null;
  note?: string | null;
  userName?: string | null;
  /** Out of scope — may be returned by the API, never rendered. */
  sku?: string | null;
  location?: string | null;
}

export interface InventoryListParams extends ListParams {
  status?: InventoryStatus;
  categoryId?: string;
}

export interface InventoryHistoryParams extends ListParams {
  productId?: string;
  type?: InventoryMovementType;
}

export interface InventoryStats {
  totalIn30d: number;
  totalOut30d: number;
  adjustments30d: number;
  /** Out of scope (price-derived) — never rendered. */
  stockValue?: number;
}

export interface InventoryDetail {
  item: InventoryItem;
  stats: InventoryStats;
  recentMovements: InventoryMovement[];
}

export interface InventorySummary {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
  /** Out of scope (price-derived) — never rendered. */
  stockValue?: number;
}
