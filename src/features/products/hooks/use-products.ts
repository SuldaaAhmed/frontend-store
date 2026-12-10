"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { productsService } from "@/services/products.service";
import type { ID } from "@/types/common.types";
import type {
  CreateProductInput,
  ProductListParams,
  UpdateProductInput,
} from "@/features/products/types/product.types";

export const productKeys = {
  all: ["products"] as const,
  lists: () => ["products", "list"] as const,
  list: (params: ProductListParams) => ["products", "list", params] as const,
  details: () => ["products", "detail"] as const,
  detail: (id: ID) => ["products", "detail", id] as const,
  options: () => ["products", "options"] as const,
  history: (id: ID) => ["products", "history", id] as const,
  summary: (id: ID) => ["products", "stock-summary", id] as const,
};

export function useProducts(params: ProductListParams, enabled = true) {
  return usePaginatedList(productKeys.list(params), () => productsService.list(params), enabled);
}

export function useProduct(id?: ID | null) {
  return useApiQuery(productKeys.detail(id ?? ""), () => productsService.getById(id!), { enabled: Boolean(id) });
}

/** Product options for comboboxes (id → "Name · SKU"). */
export function useProductOptions(enabled = true) {
  return useApiQuery(
    productKeys.options(),
    async () => {
      const params = { limit: 100, sortBy: "name", sortOrder: "asc" } as const;
      const first = await productsService.list(params);
      const remaining = await Promise.all(
        Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) =>
          productsService.list({ ...params, page: index + 2 }),
        ),
      );
      return [...first.data, ...remaining.flatMap((page) => page.data)];
    },
    { enabled, staleTime: QUERY_STALE_TIME_LONG },
  );
}

export function useProductHistory(id: ID, page = 1, limit = 10) {
  return useApiQuery(
    [...productKeys.history(id), { page, limit }] as const,
    () => productsService.history(id, { page, limit }),
    { enabled: Boolean(id) },
  );
}

export function useProductStockSummary(id: ID) {
  return useApiQuery(productKeys.summary(id), () => productsService.stockSummary(id), { enabled: Boolean(id) });
}

export function useCreateProduct() {
  return useApiMutation<CreateProductInput, unknown>({
    mutationFn: (input) => productsService.create(input),
    invalidate: [productKeys.lists(), productKeys.options(), ["inventory"]],
    successMessage: "Product created successfully",
  });
}

export function useUpdateProduct() {
  return useApiMutation<{ id: ID; input: UpdateProductInput }, unknown>({
    mutationFn: ({ id, input }) => productsService.update(id, input),
    invalidate: [productKeys.lists(), productKeys.options(), productKeys.details(), ["inventory"]],
    successMessage: "Product updated successfully",
  });
}

export function useDeleteProduct() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => productsService.remove(id).then(() => undefined),
    invalidate: [productKeys.lists(), productKeys.options(), productKeys.details(), ["inventory"]],
    successMessage: "Product deleted",
  });
}
