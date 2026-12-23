import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { VerificationStatus } from "@/lib/constants";

export interface VerificationItem {
  id: string;
  productId:string;
  productName: string;
  sku?: string | null;
  expectedQuantity: number;
  receivedQuantity?: number | null;
  note?: string | null;
}

export interface Verification extends BaseEntity {
  reference: string;
  type: "physical_count";
  approvedBy?: NamedRef | null;
  approvedAt?: string | null;
  relatedRecordId?: string | null;
  relatedReference?: string | null;
  items: VerificationItem[];
  totalExpected: number;
  totalVerified?: number | null;
  status: VerificationStatus;
  note?: string | null;
  reviewerNote?: string | null;
  requestedBy?: NamedRef | null;
  verifiedBy?: NamedRef | null;
  verifiedAt?: string | null;
}

export interface VerificationListParams extends ListParams {
  status?: VerificationStatus;
}

export interface VerificationItemInput {
  productId: string;
  physicalQuantity: number;
  note?: string;
}

export interface CreateVerificationInput {
  items: VerificationItemInput[];
  note?: string;
}

export type UpdateVerificationInput = Partial<CreateVerificationInput>;

export interface VerificationDecisionInput {
  note?: string;
  /** Optional per-item verified quantities when approving. */
  items?: { id: string; receivedQuantity: number; note?: string }[];
}
