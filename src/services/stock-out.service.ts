import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateStockOutInput,
  StockOutListParams,
  StockOutRecord,
  UpdateStockOutInput,
} from "@/features/stock-out/types/stock-out.types";

export const stockOutService = {
  async list(params?: StockOutListParams): Promise<PaginatedResponse<StockOutRecord>> {
    const response = await apiClient.get<ApiListResponse<StockOutRecord>>(API_ENDPOINTS.STOCK_OUT.LIST, {
      params,
    });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<StockOutRecord> {
    return unwrap(await apiClient.get<ApiResponse<StockOutRecord>>(API_ENDPOINTS.STOCK_OUT.DETAIL(id)));
  },

  async create(input: CreateStockOutInput): Promise<StockOutRecord> {
    return unwrap(await apiClient.post<ApiResponse<StockOutRecord>>(API_ENDPOINTS.STOCK_OUT.LIST, input));
  },

  async update(id: ID, input: UpdateStockOutInput): Promise<StockOutRecord> {
    return unwrap(
      await apiClient.patch<ApiResponse<StockOutRecord>>(API_ENDPOINTS.STOCK_OUT.DETAIL(id), input),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.STOCK_OUT.DETAIL(id));
  },
};
