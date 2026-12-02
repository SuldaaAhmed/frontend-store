import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserStatusInput,
  User,
  UserListParams,
} from "@/features/users/types/user.types";

export const usersService = {
  async list(params?: UserListParams): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<ApiListResponse<User>>(API_ENDPOINTS.USERS.LIST, { params });
    return toPaginated(response);
  },

  async getById(id: ID): Promise<User> {
    return unwrap(await apiClient.get<ApiResponse<User>>(API_ENDPOINTS.USERS.DETAIL(id)));
  },

  async create(input: CreateUserInput): Promise<User> {
    return unwrap(await apiClient.post<ApiResponse<User>>(API_ENDPOINTS.USERS.LIST, input));
  },

  async update(id: ID, input: UpdateUserInput): Promise<User> {
    return unwrap(await apiClient.patch<ApiResponse<User>>(API_ENDPOINTS.USERS.DETAIL(id), input));
  },

  async updateStatus(id: ID, input: UpdateUserStatusInput): Promise<User> {
    return unwrap(await apiClient.patch<ApiResponse<User>>(API_ENDPOINTS.USERS.STATUS(id), input));
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.USERS.DETAIL(id));
  },
};
