"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { stockInService } from "@/services/stock-in.service";
import type { ID } from "@/types/common.types";
import type {
  CreateStockInInput,
  StockInListParams,
  StockInRecord,
  UpdateStockInInput,
} from "@/features/stock-in/types/stock-in.types";

export const stockInKeys = {
  all: ["stock-in"] as const,
  lists: () => ["stock-in", "list"] as const,
  list: (params: StockInListParams) => ["stock-in", "list", params] as const,
  details: () => ["stock-in", "detail"] as const,
  detail: (id: ID) => ["stock-in", "detail", id] as const,
};

/** Keys that must be refreshed whenever stock levels change. */
export const INVENTORY_RELATED_KEYS = [["customers"], ["inventory"], ["reservations"], ["transfers", "products"], ["products"], ["dashboard"], ["notifications"]] as const;

export function useStockIn(params: StockInListParams, enabled = true) {
  return usePaginatedList(stockInKeys.list(params), () => stockInService.list(params), enabled);
}

export function useStockInRecord(id?: ID | null) {
  return useApiQuery(stockInKeys.detail(id ?? ""), () => stockInService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateStockIn() {
  return useApiMutation<CreateStockInInput, StockInRecord>({
    mutationFn: (input) => stockInService.create(input),
    invalidate: [stockInKeys.lists(), ...INVENTORY_RELATED_KEYS],
    successMessage: "Stock received",
  });
}

export function useUpdateStockIn() {
  return useApiMutation<{ id: ID; input: UpdateStockInInput }, StockInRecord>({
    mutationFn: ({ id, input }) => stockInService.update(id, input),
    invalidate: [stockInKeys.lists(), stockInKeys.details(), ...INVENTORY_RELATED_KEYS],
    successMessage: "Stock-in record updated",
  });
}
