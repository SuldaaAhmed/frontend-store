import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { AdjustmentReason, AdjustmentStatus, AdjustmentType } from "@/lib/constants";

export interface Adjustment extends BaseEntity {
  reference: string;
  productId: string;
  product?: NamedRef;
  sku?: string | null;
  unit?: string | null;
  type: AdjustmentType;
  /** Absolute quantity of the change (direction is given by `type`). */
  quantity: number;
  reason: AdjustmentReason;
  items: { id:string; productId: string; product: { name: string; unit: string }; quantity: number; note?: string | null }[];
  note?: string | null;
  status: AdjustmentStatus;
  requestedBy?: NamedRef | null;
  reviewedBy?: NamedRef | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
}

export interface AdjustmentListParams extends ListParams {
  status?: AdjustmentStatus;
  type?: AdjustmentType;
  reason?: AdjustmentReason;
  productId?: string;
}

export interface CreateAdjustmentInput {
  productId: string;
  type: AdjustmentType;
  quantity: number;
  reason: AdjustmentReason;
  note?: string;
}

export type UpdateAdjustmentInput = Pick<Adjustment, "updatedAt" | "reason" | "note"> & { items: { productId: string; quantity: number; note?: string | null }[] };
export interface AdjustmentDecisionInput {
  note?: string;
}
