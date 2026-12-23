import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { DamagedCause, DamagedStatus, DisposalMethod } from "@/lib/constants";

export interface DamagedProduct extends BaseEntity {
  reference: string;
  productId: string;
  product?: NamedRef;
  sku?: string | null;
  unit?: string | null;
  quantity: number;
  cause: DamagedCause;
  location?: string | null;
  warehouse?: NamedRef;
  sourceStoreName?: string | null;
  transferReference?: string | null;
  damagedAt?: string;
  /** Out of scope (price-derived) — may be returned by the API, never rendered. */
  estimatedLoss?: number;
  reportedBy?: NamedRef | null;
  note?: string | null;
  status?: DamagedStatus;
  transferReceiptItemId?: string | null;
  reviewedBy?: NamedRef | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
  disposalMethod?: DisposalMethod | null;
  disposedAt?: string | null;
}

export interface DamagedProductListParams extends ListParams {
  status?: DamagedStatus;
  cause?: DamagedCause;
  productId?: string;
}

export interface CreateDamagedProductInput {
  productId: string;
  quantity: number;
  cause: DamagedCause;
  location?: string;
  note?: string;
}

export type UpdateDamagedProductInput = Partial<CreateDamagedProductInput> & {updatedAt:string};

export interface DamagedProductDecisionInput {
  note?: string;
  disposalMethod?: DisposalMethod;
}
