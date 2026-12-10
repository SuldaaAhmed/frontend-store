import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { MovementStatus, ProductUnit, StockOutType } from "@/lib/constants";

export const stockOutStatusLabels = { completed: "Completed", partially_completed: "Partially Completed" } as const;
export type StockOutStatus = keyof typeof stockOutStatusLabels;

export interface StockOutRecord extends BaseEntity {
  reference: string;
  type: StockOutType;
  productId: string;
  product?: NamedRef;
  sku?: string | null;
  unit?: ProductUnit;
  quantity: number;
  items?: { productId: string; quantity: number; product?: { id: string; name: string; unit?: ProductUnit } }[];
  sampleTakenBy?: string;
  samplePurpose?: string;
  unitPrice?: number | null;
  totalAmount?: number | null;
  customerId?: string | null;
  customer?: NamedRef | null;
  /** Free-text buyer name for cash sales without a customer record. */
  customerName?: string | null;
  deliveryStaffId?: string | null;
  deliveryStaff?: NamedRef | null;
  destination?: string | null;
  deliveryId?: string | null;
  note?: string | null;
  status: MovementStatus | StockOutStatus;
  createdBy?: string | null;
  issuedAt: string;
}

export interface StockOutListParams extends ListParams {
  type?: StockOutType;
  status?: StockOutStatus;
  productId?: string;
  customerId?: string;
}

export interface CreateStockOutInput {
  type: StockOutType;
  productId: string;
  quantity: number;
  customerId?: string;
  customerName?: string;
  sampleTakenBy?: string;
  samplePurpose?: string;
  deliveryStaffId?: string;
  destination?: string;
  note?: string;
  status?: MovementStatus;
  issuedAt?: string;
}

export type UpdateStockOutInput = Partial<CreateStockOutInput>;
export type StockOutFormValues = CreateStockOutInput;

export interface ProductOption {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category?: string | null;
}
