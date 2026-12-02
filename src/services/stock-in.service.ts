import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateStockInInput,
  StockInListParams,
  StockInRecord,
  UpdateStockInInput,
} from "@/features/stock-in/types/stock-in.types";

export const stockInService = {
  async list(params?: StockInListParams): Promise<PaginatedResponse<StockInRecord>> {
    const response = await apiClient.get<ApiListResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<StockInRecord> {
    return unwrap(await apiClient.get<ApiResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.DETAIL(id)));
  },

  async create(input: CreateStockInInput): Promise<StockInRecord> {
    return unwrap(await apiClient.post<ApiResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.LIST, input));
  },

  async update(id: ID, input: UpdateStockInInput): Promise<StockInRecord> {
    return unwrap(
      await apiClient.patch<ApiResponse<StockInRecord>>(API_ENDPOINTS.STOCK_IN.DETAIL(id), input),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.STOCK_IN.DETAIL(id));
  },
};
