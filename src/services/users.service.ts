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

function normalizeUser(user: User): User {
  return {
    ...user,
    name: user.name || user.username || user.email || "Unnamed user",
    email: user.email ?? "",
    status: user.status.toLowerCase() as User["status"],
  };
}

export const usersService = {
  async list(params?: UserListParams): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<ApiListResponse<User>>(API_ENDPOINTS.USERS.LIST, { params });
    const result = toPaginated(response);
    return { ...result, data: result.data.map(normalizeUser) };
  },

  async getById(id: ID): Promise<User> {
    return normalizeUser(unwrap(await apiClient.get<ApiResponse<User>>(API_ENDPOINTS.USERS.DETAIL(id))));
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

  async resetPassword(id: ID, newPassword: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.USERS.PASSWORD(id), { newPassword });
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.USERS.DETAIL(id));
  },
};
