import type { SortOrder } from "./common.types";

export interface PaginationParams {
  /** 1-based page index. */
  page?: number;
  /** Items per page. */
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/** Common list query parameters understood by every `/api/v1/<resource>` endpoint. */
export interface ListParams extends PaginationParams {
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
  from?: string;
  to?: string;
}

export interface OffsetPagination {
  offset: number;
  limit: number;
}

export function toOffset(page = 1, limit = 10): OffsetPagination {
  return { offset: (Math.max(1, page) - 1) * limit, limit };
}

export function emptyPage<T>(page = 1, limit = 10): PaginatedResponse<T> {
  return {
    data: [],
    meta: {
      page,
      limit,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}
