import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type {
  PermissionGroup,
  PermissionListParams,
  PermissionListResponse,
  PermissionRecord,
} from "@/features/permissions/types/permission.types";

export const permissionsService = {
  /** Flat list (paginated envelope ignored — the catalogue is small). */
  async list(params?: PermissionListParams): Promise<PermissionRecord[]> {
    const response = await apiClient.get<{ success: boolean; data: PermissionRecord[] }>(
      API_ENDPOINTS.PERMISSIONS.LIST,
      { params },
    );
    return unwrap(response);
  },

  /** Catalogue grouped by module for the permissions page & role editor. */
  async groups(): Promise<PermissionGroup[]> {
    const response = await apiClient.get<ApiResponse<PermissionListResponse>>(
      `${API_ENDPOINTS.PERMISSIONS.LIST}/groups`,
    );
    return unwrap(response).groups;
  },
};
