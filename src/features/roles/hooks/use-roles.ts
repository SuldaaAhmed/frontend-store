"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { rolesService } from "@/services/roles.service";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import type { ID } from "@/types/common.types";
import type {
  CreateRoleInput,
  RoleListParams,
  UpdateRoleInput,
  UpdateRolePermissionsInput,
} from "@/features/roles/types/role.types";

// The permission catalogue hook lives with the permissions feature; re-exported here for convenience.
export { permissionKeys, usePermissionGroups } from "@/features/permissions/hooks/use-permissions";

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => ["roles", "list"] as const,
  list: (params: RoleListParams) => ["roles", "list", params] as const,
  details: () => ["roles", "detail"] as const,
  detail: (id: ID) => ["roles", "detail", id] as const,
  options: () => ["roles", "options"] as const,
  permissions: (id: ID) => ["roles", "permissions", id] as const,
};

export function useRoles(params: RoleListParams, enabled = true) {
  return usePaginatedList(roleKeys.list(params), () => rolesService.list(params), enabled);
}

export function useRole(id?: ID | null) {
  return useApiQuery(roleKeys.detail(id ?? ""), () => rolesService.getById(id!), { enabled: Boolean(id) });
}

/** Role options for user forms (cached aggressively). */
export function useRoleOptions(enabled = true) {
  return useApiQuery(roleKeys.options(), () => rolesService.listAll(), {
    enabled,
    staleTime: QUERY_STALE_TIME_LONG,
  });
}

/** Role permissions as currently stored on the server (`role.permissions`). */
export function useRolePermissions(id: ID) {
  return useApiQuery(roleKeys.permissions(id), async () => {
    const role = await rolesService.getById(id);
    return role.permissions;
  }, { enabled: Boolean(id) });
}

export function useCreateRole() {
  return useApiMutation<CreateRoleInput, unknown>({
    mutationFn: (input) => rolesService.create(input),
    invalidate: [roleKeys.lists(), roleKeys.options()],
    successMessage: "Role created successfully",
  });
}

export function useUpdateRole() {
  return useApiMutation<{ id: ID; input: UpdateRoleInput }, unknown>({
    mutationFn: ({ id, input }) => rolesService.update(id, input),
    invalidate: [roleKeys.lists(), roleKeys.options(), roleKeys.details()],
    successMessage: "Role updated successfully",
  });
}

export function useUpdateRolePermissions() {
  return useApiMutation<{ id: ID; input: UpdateRolePermissionsInput }, unknown>({
    mutationFn: ({ id, input }) => rolesService.updatePermissions(id, input),
    invalidate: [roleKeys.lists(), roleKeys.details(), roleKeys.permissions("")],
    successMessage: "Permissions saved",
  });
}

export function useDeleteRole() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => rolesService.remove(id).then(() => undefined),
    invalidate: [roleKeys.lists(), roleKeys.options(), roleKeys.details()],
    successMessage: "Role deleted",
  });
}
