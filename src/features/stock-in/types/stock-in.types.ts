import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { MovementStatus, ProductUnit, StockInType } from "@/lib/constants";

export interface StockInRecord extends BaseEntity {
  reference: string;
  type: StockInType;
  productId: string;
  product?: NamedRef;
  sku?: string | null;
  unit?: ProductUnit;
  quantity: number;
  /** Out of scope (price-derived) — may be returned by the API, never rendered or submitted. */
  unitCost?: number;
  totalCost?: number;
  supplierName?: string | null;
  customerId?: string | null;
  customer?: NamedRef | null;
  sourceLocation?: string | null;
  destinationLocation?: string | null;
  invoiceNumber?: string | null;
  note?: string | null;
  status: MovementStatus;
  receivedBy?: string | null;
  receivedAt: string;
}

export interface StockInListParams extends ListParams {
  type?: StockInType;
  status?: MovementStatus;
  productId?: string;
}

export interface CreateStockInInput {
  type: StockInType;
  productId: string;
  quantity: number;
  supplierName?: string;
  customerId?: string;
  sourceLocation?: string;
  destinationLocation?: string;
  invoiceNumber?: string;
  note?: string;
  status?: MovementStatus;
  receivedAt?: string;
}

export type UpdateStockInInput = Partial<CreateStockInInput>;
export type StockInFormValues = CreateStockInInput;
