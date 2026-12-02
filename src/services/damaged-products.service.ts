import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateDamagedProductInput,
  DamagedProduct,
  DamagedProductDecisionInput,
  DamagedProductListParams,
  UpdateDamagedProductInput,
} from "@/features/damaged-products/types/damaged-product.types";

export const damagedProductsService = {
  async list(params?: DamagedProductListParams): Promise<PaginatedResponse<DamagedProduct>> {
    const response = await apiClient.get<ApiListResponse<DamagedProduct>>(
      API_ENDPOINTS.DAMAGED_PRODUCTS.LIST,
      { params },
    );
    return toPaginated(response);
  },

  async getById(id: ID): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.get<ApiResponse<DamagedProduct>>(API_ENDPOINTS.DAMAGED_PRODUCTS.DETAIL(id)),
    );
  },

  async create(input: CreateDamagedProductInput): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.post<ApiResponse<DamagedProduct>>(API_ENDPOINTS.DAMAGED_PRODUCTS.LIST, input),
    );
  },

  async update(id: ID, input: UpdateDamagedProductInput): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.patch<ApiResponse<DamagedProduct>>(API_ENDPOINTS.DAMAGED_PRODUCTS.DETAIL(id), input),
    );
  },

  async approve(id: ID, input?: DamagedProductDecisionInput): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.post<ApiResponse<DamagedProduct>>(
        API_ENDPOINTS.DAMAGED_PRODUCTS.APPROVE(id),
        input ?? {},
      ),
    );
  },

  async reject(id: ID, input?: DamagedProductDecisionInput): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.post<ApiResponse<DamagedProduct>>(
        API_ENDPOINTS.DAMAGED_PRODUCTS.REJECT(id),
        input ?? {},
      ),
    );
  },

  async dispose(id: ID, input: DamagedProductDecisionInput): Promise<DamagedProduct> {
    return unwrap(
      await apiClient.post<ApiResponse<DamagedProduct>>(
        API_ENDPOINTS.DAMAGED_PRODUCTS.DISPOSE(id),
        input,
      ),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.DAMAGED_PRODUCTS.DETAIL(id));
  },
};
