import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  Category,
  CategoryListParams,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/features/categories/types/category.types";

export const categoriesService = {
  async list(params?: CategoryListParams): Promise<PaginatedResponse<Category>> {
    const response = await apiClient.get<ApiListResponse<Category>>(API_ENDPOINTS.CATEGORIES.LIST, { params });
    return toPaginated(response);
  },

  async listAll(): Promise<Category[]> {
    const response = await apiClient.get<ApiListResponse<Category>>(API_ENDPOINTS.CATEGORIES.LIST, {
      params: { limit: 100, sortBy: "name", sortOrder: "asc" },
    });
    return response.data;
  },

  async getById(id: ID): Promise<Category> {
    return unwrap(await apiClient.get<ApiResponse<Category>>(API_ENDPOINTS.CATEGORIES.DETAIL(id)));
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    return unwrap(await apiClient.post<ApiResponse<Category>>(API_ENDPOINTS.CATEGORIES.LIST, input));
  },

  async update(id: ID, input: UpdateCategoryInput): Promise<Category> {
    return unwrap(
      await apiClient.patch<ApiResponse<Category>>(API_ENDPOINTS.CATEGORIES.DETAIL(id), input),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.CATEGORIES.DETAIL(id));
  },
};
