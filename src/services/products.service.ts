import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateProductInput,
  Product,
  ProductHistoryEntry,
  ProductListParams,
  ProductStockSummary,
  UpdateProductInput,
} from "@/features/products/types/product.types";

export const productsService = {
  async list(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<ApiListResponse<Product>>(API_ENDPOINTS.PRODUCTS.LIST, { params });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<Product> {
    return unwrap(await apiClient.get<ApiResponse<Product>>(API_ENDPOINTS.PRODUCTS.DETAIL(id)));
  },

  async create(input: CreateProductInput): Promise<Product> {
    return unwrap(await apiClient.post<ApiResponse<Product>>(API_ENDPOINTS.PRODUCTS.LIST, input));
  },

  async update(id: ID, input: UpdateProductInput): Promise<Product> {
    return unwrap(await apiClient.patch<ApiResponse<Product>>(API_ENDPOINTS.PRODUCTS.DETAIL(id), input));
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PRODUCTS.DETAIL(id));
  },

  async history(id: ID, params?: { page?: number; limit?: number }): Promise<PaginatedResponse<ProductHistoryEntry>> {
    const response = await apiClient.get<ApiListResponse<ProductHistoryEntry>>(
      API_ENDPOINTS.PRODUCTS.HISTORY(id),
      { params },
    );
    return toPaginated(response);
  },

  async stockSummary(id: ID): Promise<ProductStockSummary> {
    return unwrap(
      await apiClient.get<ApiResponse<ProductStockSummary>>(
        `${API_ENDPOINTS.PRODUCTS.DETAIL(id)}/stock-summary`,
      ),
    );
  },
};
