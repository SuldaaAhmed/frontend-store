import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import {
  stockInApiTypes,
  type CreateStockInInput,
  type StockInListParams,
  type StockInRecord,
  type UpdateStockInInput,
} from "@/features/stock-in/types/stock-in.types";

const createPaths = {
  purchase: "new-stock",
  customer_return: "customer-return",
  opening_balance: "opening-balance",
  transfer_in: "transfer-in",
} as const;

export const stockInService = {
  async list({ type, ...params }: StockInListParams = {}) {
    return toPaginated(await apiClient.get<ApiListResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.LIST, {
      params: { ...params, type: type && stockInApiTypes[type] },
    }));
  },

  async getById(id: ID) {
    return unwrap(await apiClient.get<ApiResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.DETAIL(id)));
  },

  async create({ type, ...input }: CreateStockInInput) {
    return unwrap(await apiClient.post<ApiResponse<StockInRecord>>(
      `${API_ENDPOINTS.STOCK_IN.LIST}/${createPaths[type]}`,
      input,
    ));
  },

  async update(id: ID, input: UpdateStockInInput) {
    return unwrap(await apiClient.patch<ApiResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.DETAIL(id), input));
  },
};
