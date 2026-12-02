import type { BaseEntity, EntityStatus } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";

export interface Category extends BaseEntity {
  name: string;
  status: EntityStatus;
  /** Metadata returned by the API (products attached to this category). */
  productCount: number;
  /** Out of scope — may be returned by the API, never rendered or edited (spec p.2). */
  slug?: string | null;
  description?: string | null;
}

export interface CategoryListParams extends ListParams {
  status?: EntityStatus;
}

export interface CreateCategoryInput {
  name: string;
  status: EntityStatus;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;
export type CategoryFormValues = CreateCategoryInput;
