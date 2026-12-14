import type { BaseEntity, EntityStatus, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { InventoryStatus, InventoryMovementType, ProductUnit } from "@/lib/constants";

/**
 * Product catalogue record.
 *
 * Managed fields (spec p.2 / step 09): name, category, unit, minimum stock level, status.
 * `quantity` is a read-only stock summary maintained by the backend from stock movements.
 * The optional block at the end lists fields the current API may still return but that are
 * explicitly out of scope — they are never rendered or edited by the UI.
 */
export interface Product extends BaseEntity {
  name: string;
  categoryId: string;
  category?: NamedRef;
  unit: ProductUnit;
  minStockLevel: number;
  status: EntityStatus;
  /** Read-only stock summary (backend is the source of truth). */
  quantity: number;
  availableQuantity?: number;
  /** Out of scope — returned by the API for backwards compatibility, not used by the UI. */
  sku?: string | null;
  barcode?: string | null;
  description?: string | null;
  costPrice?: number;
  sellingPrice?: number;
  reorderQuantity?: number;
  imageUrl?: string | null;
  location?: string | null;
  supplier?: string | null;
}

export interface ProductListParams extends ListParams {
  status?: EntityStatus;
  categoryId?: string;
  stockStatus?: InventoryStatus;
}

export interface CreateProductInput {
  name: string;
  categoryId: string;
  unit: ProductUnit;
  minStockLevel: number;
  status: EntityStatus;
}

export type UpdateProductInput = Partial<CreateProductInput>;
export type ProductFormValues = CreateProductInput;

/** Stock movement entry shown on product / inventory history views. */
export interface ProductHistoryEntry {
  id: string;
  productId: string;
  type: InventoryMovementType;
  /** Signed change in stock (+ received, − issued). */
  quantity: number;
  balanceAfter: number;
  reference?: string | null;
  note?: string | null;
  userName?: string | null;
  createdAt: string;
}

export interface ProductStockSummary {
  productId: string;
  quantity: number;
  minStockLevel: number;
  reorderQuantity?: number;
  status: InventoryStatus;
  unit: ProductUnit;
  totalIn: number;
  totalOut: number;
  lastMovementAt?: string | null;
  /** Out of scope — not rendered. */
  costPrice?: number;
  stockValue?: number;
}
