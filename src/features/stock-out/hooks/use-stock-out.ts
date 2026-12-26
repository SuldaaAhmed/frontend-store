"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { stockOutService } from "@/services/stock-out.service";
import type { ID } from "@/types/common.types";
import type {
  CreateStockOutInput,
  StockOutListParams,
  UpdateStockOutInput,
} from "@/features/stock-out/types/stock-out.types";
import { INVENTORY_RELATED_KEYS } from "@/features/stock-in/hooks/use-stock-in";

export const stockOutKeys = {
  all: ["stock-out"] as const,
  lists: () => ["stock-out", "list"] as const,
  list: (params: StockOutListParams) => ["stock-out", "list", params] as const,
  details: () => ["stock-out", "detail"] as const,
  detail: (id: ID) => ["stock-out", "detail", id] as const,
};

export function useStockOut(params: StockOutListParams, enabled = true) {
  return usePaginatedList(stockOutKeys.list(params), () => stockOutService.list(params), enabled);
}

export function useStockOutRecord(id?: ID | null) {
  return useApiQuery(stockOutKeys.detail(id ?? ""), () => stockOutService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateStockOut() {
  return useApiMutation<CreateStockOutInput, unknown>({
    mutationFn: (input) => stockOutService.create(input),
    invalidate: [stockOutKeys.lists(), ["sales-report"], ["deliveries"], ...INVENTORY_RELATED_KEYS],
    successMessage: (_data, vars) => `Stock issued (${vars.type.replace("_", " ")})`,
  });
}

export function useUpdateStockOut() {
  return useApiMutation<{ id: ID; input: UpdateStockOutInput }, unknown>({
    mutationFn: ({ id, input }) => stockOutService.update(id, input),
    invalidate: [stockOutKeys.lists(), ["sales-report"], stockOutKeys.details(), ["deliveries"], ...INVENTORY_RELATED_KEYS],
    successMessage: "Stock-out record updated",
  });
}

export function useDeleteStockOut() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => stockOutService.remove(id).then(() => undefined),
    invalidate: [stockOutKeys.lists(), ["sales-report"], stockOutKeys.details(), ["deliveries"], ...INVENTORY_RELATED_KEYS],
    successMessage: "Stock-out record deleted",
  });
}
