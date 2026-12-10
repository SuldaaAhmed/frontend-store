import { apiClient, unwrap } from "@/lib/api-client";
import { getModuleLabel } from "@/lib/permissions";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type {
  PermissionGroup,
  PermissionListParams,
  PermissionRecord,
} from "@/features/permissions/types/permission.types";

export const permissionsService = {
  /** Flat list (paginated envelope ignored — the catalogue is small). */
  async list(params?: PermissionListParams): Promise<PermissionRecord[]> {
    const response = await apiClient.get<{ success: boolean; data: (Omit<PermissionRecord, "name"> & { key: string })[] }>(
      API_ENDPOINTS.PERMISSIONS.LIST,
      { params },
    );
    return unwrap(response).map(({ key, ...permission }) => ({ ...permission, name: key }));
  },

  /** Catalogue grouped by module for the permissions page & role editor. */
  async groups(): Promise<PermissionGroup[]> {
    const groups = new Map<string, PermissionGroup>();
    for (const permission of await permissionsService.list()) {
      const { module } = permission;
      const group = groups.get(module) ?? { module, label: getModuleLabel(module), permissions: [] };
      group.permissions.push(permission);
      groups.set(module, group);
    }
    return [...groups.values()];
  },
};
