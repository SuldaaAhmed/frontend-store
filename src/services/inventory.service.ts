import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  InventoryDetail,
  InventoryItem,
  InventoryListParams,
  InventoryMovement,
  InventoryHistoryParams,
  InventorySummary,
} from "@/features/inventory/types/inventory.types";

export const inventoryService = {
  async list(params?: InventoryListParams): Promise<PaginatedResponse<InventoryItem>> {
    const response = await apiClient.get<ApiListResponse<InventoryItem>>(API_ENDPOINTS.INVENTORY.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async detail(productId: ID): Promise<InventoryDetail> {
    return unwrap(
      await apiClient.get<ApiResponse<InventoryDetail>>(API_ENDPOINTS.INVENTORY.DETAIL(productId)),
    );
  },

  async history(params?: InventoryHistoryParams): Promise<PaginatedResponse<InventoryMovement>> {
    const response = await apiClient.get<ApiListResponse<InventoryMovement>>(
      API_ENDPOINTS.INVENTORY.HISTORY,
      { params },
    );
    return toPaginated(response);
  },

  async lowStock(params?: InventoryListParams): Promise<PaginatedResponse<InventoryItem>> {
    const response = await apiClient.get<ApiListResponse<InventoryItem>>(API_ENDPOINTS.INVENTORY.LOW_STOCK, {
      params,
    });
    return toPaginated(response);
  },

  async outOfStock(params?: InventoryListParams): Promise<PaginatedResponse<InventoryItem>> {
    const response = await apiClient.get<ApiListResponse<InventoryItem>>(
      API_ENDPOINTS.INVENTORY.OUT_OF_STOCK,
      { params },
    );
    return toPaginated(response);
  },

  async summary(): Promise<InventorySummary> {
    return unwrap(await apiClient.get<ApiResponse<InventorySummary>>(`${API_ENDPOINTS.INVENTORY.LIST}/summary`));
  },
};
