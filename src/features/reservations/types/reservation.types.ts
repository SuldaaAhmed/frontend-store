import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { ReservationStatus } from "@/lib/constants";

export interface Reservation extends BaseEntity {
  shortages?: { productId: string; name: string; unit: string; shortage: number; currentQuantity: number; reservedQuantity: number }[];
  reference: string;
  stockOutId?: string;
  items: { id:string; productId: string; quantity: number; product: { name: string; unit: string } }[];
  productId: string;
  product?: NamedRef;
  sku?: string | null;
  unit?: string | null;
  customerId: string;
  customer?: NamedRef;
  quantity: number;
  reservedAt: string;
  expiresAt: string | null;
  status: ReservationStatus;
  note?: string | null;
  approvedBy?: NamedRef | null;
  approvedAt?: string | null;
  fulfilledAt?: string | null;
  cancellationReason?: string | null;
}

export interface ReservationListParams extends ListParams {
  status?: ReservationStatus;
  productId?: string;
  customerId?: string;
}

export interface CreateReservationInput {
  productId: string;
  customerId: string;
  quantity: number;
  expiresAt: string;
  note?: string;
}

export type UpdateReservationInput = Partial<CreateReservationInput>;
export interface ReservationDecisionInput {
  note?: string;
}
