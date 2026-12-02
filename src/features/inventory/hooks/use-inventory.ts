"use client";

import { useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { inventoryService } from "@/services/inventory.service";
import type { ID } from "@/types/common.types";
import type {
  InventoryHistoryParams,
  InventoryListParams,
} from "@/features/inventory/types/inventory.types";

export const inventoryKeys = {
  all: ["inventory"] as const,
  lists: () => ["inventory", "list"] as const,
  list: (params: InventoryListParams) => ["inventory", "list", params] as const,
  lowStock: (params: InventoryListParams) => ["inventory", "low-stock", params] as const,
  outOfStock: (params: InventoryListParams) => ["inventory", "out-of-stock", params] as const,
  history: (params: InventoryHistoryParams) => ["inventory", "history", params] as const,
  details: () => ["inventory", "detail"] as const,
  detail: (id: ID) => ["inventory", "detail", id] as const,
  summary: () => ["inventory", "summary"] as const,
};

export function useInventory(params: InventoryListParams, enabled = true) {
  return usePaginatedList(inventoryKeys.list(params), () => inventoryService.list(params), enabled);
}

export function useLowStock(params: InventoryListParams, enabled = true) {
  return usePaginatedList(inventoryKeys.lowStock(params), () => inventoryService.lowStock(params), enabled);
}

export function useOutOfStock(params: InventoryListParams, enabled = true) {
  return usePaginatedList(inventoryKeys.outOfStock(params), () => inventoryService.outOfStock(params), enabled);
}

export function useInventoryHistory(params: InventoryHistoryParams, enabled = true) {
  return usePaginatedList(inventoryKeys.history(params), () => inventoryService.history(params), enabled);
}

export function useInventoryDetail(productId: ID) {
  return useApiQuery(inventoryKeys.detail(productId), () => inventoryService.detail(productId), {
    enabled: Boolean(productId),
  });
}

export function useInventorySummary(enabled = true) {
  return useApiQuery(inventoryKeys.summary(), () => inventoryService.summary(), { enabled });
}
