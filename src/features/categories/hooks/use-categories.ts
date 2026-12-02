"use client";

import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { categoriesService } from "@/services/categories.service";
import type { ID } from "@/types/common.types";
import type {
  CategoryListParams,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/features/categories/types/category.types";

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => ["categories", "list"] as const,
  list: (params: CategoryListParams) => ["categories", "list", params] as const,
  details: () => ["categories", "detail"] as const,
  detail: (id: ID) => ["categories", "detail", id] as const,
  options: () => ["categories", "options"] as const,
};

export function useCategories(params: CategoryListParams, enabled = true) {
  return usePaginatedList(categoryKeys.list(params), () => categoriesService.list(params), enabled);
}

export function useCategory(id?: ID | null) {
  return useApiQuery(
    categoryKeys.detail(id ?? ""),
    () => categoriesService.getById(id!),
    { enabled: Boolean(id) },
  );
}

/** Lightweight list for select inputs (cached aggressively). */
export function useCategoryOptions() {
  return useApiQuery(categoryKeys.options(), () => categoriesService.listAll(), {
    staleTime: QUERY_STALE_TIME_LONG,
  });
}

export function useCreateCategory() {
  return useApiMutation<CreateCategoryInput, unknown>({
    mutationFn: (input) => categoriesService.create(input),
    invalidate: [categoryKeys.lists(), categoryKeys.options()],
    successMessage: "Category created successfully",
  });
}

export function useUpdateCategory() {
  return useApiMutation<{ id: ID; input: UpdateCategoryInput }, unknown>({
    mutationFn: ({ id, input }) => categoriesService.update(id, input),
    invalidate: [categoryKeys.lists(), categoryKeys.options(), categoryKeys.details()],
    successMessage: "Category updated successfully",
  });
}

export function useDeleteCategory() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => categoriesService.remove(id).then(() => undefined),
    invalidate: [categoryKeys.lists(), categoryKeys.options(), categoryKeys.details()],
    successMessage: "Category deleted",
  });
}
