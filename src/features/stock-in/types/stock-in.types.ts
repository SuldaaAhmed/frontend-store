import type { BaseEntity } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { StockInType } from "@/lib/constants";

export const stockInApiTypes = {
  purchase: "NEW_STOCK",
  opening_balance: "OPENING_BALANCE",
  customer_return: "CUSTOMER_RETURN",
  transfer_in: "TRANSFER_IN",
} as const satisfies Record<StockInType, string>;

export interface StockInRecord extends BaseEntity {
  referenceNumber: string;
  type: (typeof stockInApiTypes)[StockInType];
  status: "RECEIVED";
  date: string;
  items: {
    id: string;
    productId: string;
    product: { name: string; unit: string };
    receivedQuantity: number;
    damagedQuantity?: number;
    missingQuantity?: number;
    expectedQuantity?: number | null;
    note?: string | null;
  }[];
  customerId?: string | null;
  customer?: { fullName: string } | null;
  receivedBy?: { name: string } | null;
  supplierName?: string | null;
  senderPosition?: string | null;
  dispatchReference?: string | null;
  vehicleRegistration?: string | null;
  vehicleType?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  sourceStoreName?: string | null;
  invoiceNumber?: string | null;
  contactPerson?: string | null;
  phone?: string | null;
  manualTransfer?: boolean;
  dispatchedTransferId?: string | null;
  verifiedBy?: { name: string };
  transferReference?: string | null;
  note?: string | null;
}

export interface StockInListParams extends ListParams {
  type?: StockInType;
}

interface ReceiptFields {
  date?: string;
  note?: string;
}

interface SingleProduct {
  productId: string;
  quantity: number;
}

export type CreateStockInInput = ReceiptFields & (
  | (SingleProduct & { type: "purchase"; supplierName: string; invoiceNumber?: string })
  | (SingleProduct & { type: "customer_return"; customerId: string; returnReason: string })
  | (SingleProduct & { type: "opening_balance" })
);

export interface UpdateStockInInput {
  note?: string | null;
  contactPerson?: string | null;
  phone?: string | null;
  transferReference?: string | null;
}
