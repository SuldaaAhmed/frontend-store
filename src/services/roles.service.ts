import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateRoleInput,
  Role,
  RoleListParams,
  UpdateRoleInput,
  UpdateRolePermissionsInput,
} from "@/features/roles/types/role.types";

export const rolesService = {
  async list(params?: RoleListParams): Promise<PaginatedResponse<Role>> {
    const response = await apiClient.get<ApiListResponse<Role>>(API_ENDPOINTS.ROLES.LIST, { params });
    return toPaginated(response);
  },

  async listAll(): Promise<Role[]> {
    const response = await apiClient.get<ApiListResponse<Role>>(API_ENDPOINTS.ROLES.LIST, {
      params: { limit: 100, sortBy: "name", sortOrder: "asc" },
    });
    return response.data;
  },

  async getById(id: ID): Promise<Role> {
    return unwrap(await apiClient.get<ApiResponse<Role>>(API_ENDPOINTS.ROLES.DETAIL(id)));
  },

  async create(input: CreateRoleInput): Promise<Role> {
    return unwrap(await apiClient.post<ApiResponse<Role>>(API_ENDPOINTS.ROLES.LIST, input));
  },

  async update(id: ID, input: UpdateRoleInput): Promise<Role> {
    return unwrap(await apiClient.patch<ApiResponse<Role>>(API_ENDPOINTS.ROLES.DETAIL(id), input));
  },

  async updatePermissions(id: ID, input: UpdateRolePermissionsInput): Promise<Role> {
    return unwrap(
      await apiClient.put<ApiResponse<Role>>(API_ENDPOINTS.ROLES.PERMISSIONS(id), input),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ROLES.DETAIL(id));
  },
};
