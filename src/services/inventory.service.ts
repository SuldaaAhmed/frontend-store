import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  InventoryDetail, InventoryItem, InventoryListParams, InventoryMovement,
  InventoryHistoryParams, InventorySummary,
} from "@/features/inventory/types/inventory.types";

interface StockPosition {
  id: string;
  productId: string;
  productName: string;
  category: { id: string; name: string } | null;
  unit: InventoryItem["unit"];
  currentQuantity: number;
  minimumStock: number;
  stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  updatedAt: string;
}

type LedgerMovement = {
  id: string;
  productId: string;
  product: { name: string };
  performedBy?: { name: string } | null;
  performedAt: string;
  movementType: string;
  direction: "IN" | "OUT";
  quantity: number;
  stockAfter: number;
  displayReference?: string;
  displayNote?: string | null;
  referenceId?: string | null;
  note?: string | null;
};

function mapMovementType(type: string): InventoryMovement["type"] {
  if (type === "ADJUSTMENT_IN" || type === "ADJUSTMENT_OUT") return "adjustment";
  if (type === "DAMAGED_OUT") return "damage";
  return type.toLowerCase() as InventoryMovement["type"];
}

async function stockPositions(path: string, params?: object) {
  const response = toPaginated(await apiClient.get<ApiListResponse<StockPosition>>(path, { params }));
  return {
    ...response,
    data: response.data.map((row): InventoryItem => ({
      id: row.id, productId: row.productId, name: row.productName,
      categoryId: row.category?.id ?? "", category: row.category?.name ?? null,
      unit: row.unit, quantity: row.currentQuantity, minStockLevel: row.minimumStock,
      status: row.stockStatus.toLowerCase() as InventoryItem["status"],
      createdAt: row.updatedAt, updatedAt: row.updatedAt,
    })),
  };
}

export const inventoryService = {
  async list({ status, ...params }: InventoryListParams = {}) {
    if (status) {
      return stockPositions(`${API_ENDPOINTS.INVENTORY.LIST}/search`, { ...params, stockStatus: status.toUpperCase() });
    }
    return toPaginated(await apiClient.get<ApiListResponse<InventoryItem>>(API_ENDPOINTS.INVENTORY.LIST, { params }));
  },

  async detail(productId: ID): Promise<InventoryDetail> {
    const detail = unwrap(await apiClient.get<ApiResponse<InventoryDetail>>(API_ENDPOINTS.INVENTORY.DETAIL(productId)));
    return {
      ...detail,
      recentMovements: detail.recentMovements.map((movement) => ({ ...movement, type: mapMovementType(movement.type) })),
    };
  },

  async history({ type, ...params }: InventoryHistoryParams = {}) {
    const movementType = type === "damage" ? "DAMAGED_OUT" : type?.toUpperCase();
    const response = toPaginated(await apiClient.get<ApiListResponse<LedgerMovement>>(API_ENDPOINTS.INVENTORY.HISTORY, {
      params: { ...params, movementType },
    }));
    return {
      ...response,
      data: response.data.map((row): InventoryMovement => ({
        id: row.id, productId: row.productId, productName: row.product.name,
        createdAt: row.performedAt, updatedAt: row.performedAt,
        type: mapMovementType(row.movementType),
        quantity: row.direction === "OUT" ? -row.quantity : row.quantity,
        balanceAfter: row.stockAfter, reference: row.displayReference ?? row.referenceId, note: row.displayNote ?? row.note,
        userName: row.performedBy?.name,
      })),
    };
  },

  lowStock(params?: InventoryListParams) {
    return stockPositions(API_ENDPOINTS.INVENTORY.LOW_STOCK, params);
  },

  outOfStock(params?: InventoryListParams) {
    return stockPositions(API_ENDPOINTS.INVENTORY.OUT_OF_STOCK, params);
  },

  async summary(): Promise<InventorySummary> {
    return unwrap(await apiClient.get<ApiResponse<InventorySummary>>(`${API_ENDPOINTS.INVENTORY.LIST}/summary`));
  },
};
