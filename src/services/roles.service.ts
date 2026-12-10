import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { permissionsService } from "@/services/permissions.service";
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

type BackendRole = Omit<Role, "userCount" | "permissions"> & {
  usersCount: number;
  permissions: { key: string }[];
};

function normalizeRole({ usersCount, permissions, ...role }: BackendRole): Role {
  return { ...role, userCount: usersCount, permissions: permissions.map(({ key }) => key) };
}

export const rolesService = {
  async list(params?: RoleListParams): Promise<PaginatedResponse<Role>> {
    const response = await apiClient.get<ApiListResponse<BackendRole>>(API_ENDPOINTS.ROLES.LIST, { params });
    const result = toPaginated(response);
    return { ...result, data: result.data.map(normalizeRole) };
  },

  async listAll(): Promise<Role[]> {
    const response = await apiClient.get<ApiListResponse<BackendRole>>(API_ENDPOINTS.ROLES.LIST, {
      params: { limit: 100, sortBy: "name", sortOrder: "asc" },
    });
    return response.data.map(normalizeRole);
  },

  async getById(id: ID): Promise<Role> {
    return normalizeRole(unwrap(await apiClient.get<ApiResponse<BackendRole>>(API_ENDPOINTS.ROLES.DETAIL(id))));
  },

  async create(input: CreateRoleInput): Promise<Role> {
    return unwrap(await apiClient.post<ApiResponse<Role>>(API_ENDPOINTS.ROLES.LIST, input));
  },

  async update(id: ID, input: UpdateRoleInput): Promise<Role> {
    return unwrap(await apiClient.patch<ApiResponse<Role>>(API_ENDPOINTS.ROLES.DETAIL(id), input));
  },

  async updatePermissions(id: ID, input: UpdateRolePermissionsInput): Promise<Role> {
    const catalog = await permissionsService.list();
    const idsByKey = new Map(catalog.map(({ name, id }) => [name, id]));
    const permissionIds = input.permissions.map((key) => {
      const id = idsByKey.get(key);
      if (!id) throw new Error("A selected permission is no longer available.");
      return id;
    });
    await apiClient.put(API_ENDPOINTS.ROLES.PERMISSIONS(id), { permissionIds });
    return rolesService.getById(id);
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.ROLES.DETAIL(id));
  },
};
