"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { damagedProductsService } from "@/services/damaged-products.service";
import type { ID } from "@/types/common.types";
import type {
  CreateDamagedProductInput,
  UpdateDamagedProductInput,
  DamagedProductListParams,
} from "@/features/damaged-products/types/damaged-product.types";

export const damagedProductKeys = {
  all: ["damaged-products"] as const,
  lists: () => ["damaged-products", "list"] as const,
  list: (params: DamagedProductListParams) => ["damaged-products", "list", params] as const,
  details: () => ["damaged-products", "detail"] as const,
  detail: (id: ID) => ["damaged-products", "detail", id] as const,
};

const RELATED = [["transfers"], ["inventory"], ["reservations"], ["products"], ["dashboard"], ["notifications"], ["activity-logs"]] as const;

export function useDamagedProducts(params: DamagedProductListParams, enabled = true) {
  return usePaginatedList(damagedProductKeys.list(params), () => damagedProductsService.list(params), enabled);
}

export function useDamagedProduct(id?: ID | null) {
  return useApiQuery(damagedProductKeys.detail(id ?? ""), () => damagedProductsService.getById(id!), {
    enabled: Boolean(id),
  });
}

export function useCreateDamagedProduct() {
  return useApiMutation<CreateDamagedProductInput, unknown>({
    mutationFn: (input) => damagedProductsService.create(input),
    invalidate: [damagedProductKeys.lists(), ...RELATED],
    successMessage: "Damage recorded and stock deducted",
  });
}

export function useCorrectDamage() {
  return useApiMutation<{ id: ID; input: UpdateDamagedProductInput }, unknown>({
    mutationFn: ({ id, input }) => damagedProductsService.update(id, input),
    invalidate: [damagedProductKeys.lists(), damagedProductKeys.details(), ...RELATED],
    successMessage: "Damage corrected and inventory updated",
  });
}
