"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { damagedProductsService } from "@/services/damaged-products.service";
import type { ID } from "@/types/common.types";
import type {
  CreateDamagedProductInput,
  DamagedProductDecisionInput,
  DamagedProductListParams,
} from "@/features/damaged-products/types/damaged-product.types";

export const damagedProductKeys = {
  all: ["damaged-products"] as const,
  lists: () => ["damaged-products", "list"] as const,
  list: (params: DamagedProductListParams) => ["damaged-products", "list", params] as const,
  details: () => ["damaged-products", "detail"] as const,
  detail: (id: ID) => ["damaged-products", "detail", id] as const,
};

const RELATED = [["inventory"], ["products"], ["dashboard"], ["notifications"], ["activity-logs"]] as const;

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
    successMessage: "Damage reported",
  });
}

export function useApproveDamagedProduct() {
  return useApiMutation<{ id: ID; input?: DamagedProductDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => damagedProductsService.approve(id, input),
    invalidate: [damagedProductKeys.lists(), damagedProductKeys.details(), ...RELATED],
    successMessage: "Damage approved — stock written down",
  });
}

export function useRejectDamagedProduct() {
  return useApiMutation<{ id: ID; input?: DamagedProductDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => damagedProductsService.reject(id, input),
    invalidate: [damagedProductKeys.lists(), damagedProductKeys.details(), ...RELATED],
    successMessage: "Damage report rejected",
  });
}

export function useDisposeDamagedProduct() {
  return useApiMutation<{ id: ID; input: DamagedProductDecisionInput }, unknown>({
    mutationFn: ({ id, input }) => damagedProductsService.dispose(id, input),
    invalidate: [damagedProductKeys.lists(), damagedProductKeys.details(), ...RELATED],
    successMessage: "Goods disposed",
  });
}

export function useDeleteDamagedProduct() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => damagedProductsService.remove(id).then(() => undefined),
    invalidate: [damagedProductKeys.lists(), damagedProductKeys.details()],
    successMessage: "Record deleted",
  });
}
