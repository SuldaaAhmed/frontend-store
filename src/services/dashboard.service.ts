
import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ProductUnit } from "@/lib/constants";
import type {
  DashboardSummary,
  LowStockItem,
  OutOfStockItem,
} from "@/features/dashboard/types/dashboard.types";

interface DashboardOverviewApiResponse {
  success: boolean;
  message?: string;
  data?: {
    products: number;
    categories: number;
    customers: number;
    users: number;
    totalStockQuantity: number;
    lowStock: number;
    outOfStock: number;
    stockInToday: number;
    stockOutToday: number;
    deliveries: Record<string, number>;
  };
}

interface InventoryApiItem {
  id: string;
  productId: string;
  productName: string;
  category: { id: string; name: string } | null;
  unit: ProductUnit;
  currentQuantity: number;
  minimumStock: number;
  shortageQuantity: number;
  stockStatus: string;
  updatedAt: string;
}

interface InventoryListApiResponse {
  success: boolean;
  message?: string;
  data?: InventoryApiItem[];
  summary?: {
    totalLowStockProducts?: number;
    totalOutOfStockProducts?: number;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function mapInventoryItem(item: InventoryApiItem): LowStockItem {
  return {
    productId: item.productId,
    name: item.productName,
    category: item.category?.name ?? null,
    unit: item.unit,
    quantity: item.currentQuantity,
    minStockLevel: item.minimumStock,
  };
}

function validateInventoryResponse(
  response: InventoryListApiResponse,
): InventoryApiItem[] {
  if (!response.success) {
    throw new Error(response.message || "Unable to load inventory data.");
  }

  if (!Array.isArray(response.data)) {
    throw new Error("Invalid inventory response from server.");
  }

  return response.data;
}

export const dashboardService = {
  async summary(): Promise<DashboardSummary> {
    const response =
      await apiClient.get<DashboardOverviewApiResponse>(
        API_ENDPOINTS.DASHBOARD.SUMMARY,
      );

    if (!response.success || !response.data) {
      throw new Error(
        response.message || "Unable to load dashboard overview.",
      );
    }

    return {
  totalProducts: response.data.products,
  totalCustomers: response.data.customers,
  inventoryUnits: response.data.totalStockQuantity,
  lowStockCount: response.data.lowStock,
  outOfStockCount: response.data.outOfStock,
  totalStockOuts: response.data.stockOutToday,
};
  },

  async lowStock(limit = 5): Promise<LowStockItem[]> {
    const response =
      await apiClient.get<InventoryListApiResponse>(
        API_ENDPOINTS.INVENTORY.LOW_STOCK,
        {
          params: { page: 1, limit },
        },
      );

    return validateInventoryResponse(response).map(mapInventoryItem);
  },

  async outOfStock(limit = 5): Promise<OutOfStockItem[]> {
    const response =
      await apiClient.get<InventoryListApiResponse>(
        API_ENDPOINTS.INVENTORY.OUT_OF_STOCK,
        {
          params: { page: 1, limit },
        },
      );

    return validateInventoryResponse(response).map(mapInventoryItem);
  },
};
