"use client";

import { useApiQuery } from "@/hooks/use-api";
import { permissionsService } from "@/services/permissions.service";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import type { PermissionListParams } from "@/features/permissions/types/permission.types";

export const permissionKeys = {
  all: ["permissions"] as const,
  list: (params?: PermissionListParams) => ["permissions", "list", params ?? {}] as const,
  groups: () => ["permissions", "groups"] as const,
};

/** Flat permission catalogue (`GET /permissions`). The catalogue is small, so it is cached aggressively. */
export function usePermissionList(params?: PermissionListParams, enabled = true) {
  return useApiQuery(permissionKeys.list(params), () => permissionsService.list(params), {
    enabled,
    staleTime: QUERY_STALE_TIME_LONG,
  });
}

/** Permission catalogue grouped by module — used by the permissions page, role editor and user details. */
export function usePermissionGroups(enabled = true) {
  return useApiQuery(permissionKeys.groups(), () => permissionsService.groups(), {
    enabled,
    staleTime: QUERY_STALE_TIME_LONG,
  });
}
