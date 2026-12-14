
import type { BaseEntity, EntityStatus } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";

export type CustomerType = "individual" | "business";

export interface Customer extends BaseEntity {
  name: string;
  type: CustomerType;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  status: EntityStatus;
  notes?: string | null;

  /** Number of stock-out records associated with this customer. */
  totalOrders: number;

  /** Not currently provided by the backend. */
  outstandingBalance: number | null;

  /** Not currently provided by the backend. */
  lastOrderAt?: string | null;
}

export interface CustomerListParams extends ListParams {
  status?: EntityStatus;
  type?: CustomerType;
}

export interface CreateCustomerInput {
  name: string;
  type: CustomerType;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  country?: string;
  status: EntityStatus;
  notes?: string;
}

export type UpdateCustomerInput = Partial<CreateCustomerInput>;
export type CustomerFormValues = CreateCustomerInput;

/* -------------------------------------------------------------------------- */
/* Customer history                                                           */
/* -------------------------------------------------------------------------- */

export type CustomerHistoryType = "stock_out" | "stock_in" | "reservation";

export interface CustomerHistoryEntry {
  id: string;
  type: CustomerHistoryType;
  reference: string;
  description: string;
  quantity: number;
  amount: number | null;
  status: string;
  createdAt: string;
}

export interface CustomerHistoryParams extends ListParams {
  type?: CustomerHistoryType;
}