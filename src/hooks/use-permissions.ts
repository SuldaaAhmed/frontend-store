"use client";

import { useAuth } from "@/providers/auth-provider";
import { isAdminRole } from "@/lib/permissions";
import type { Permission } from "@/lib/permissions";

/**
 * Permission helpers bound to the current session.
 * See `features/permissions/hooks/use-permissions.ts` for the permission catalogue queries.
 */
export function usePermissions() {
  const { user, hasPermission, hasAllPermissions } = useAuth();
  const permissions = user?.permissions ?? [];

  return {
    permissions,
    hasPermission,
    hasAllPermissions,
    isAdmin: isAdminRole(user?.role?.name),
    role: user?.role?.name ?? null,
    isSignedIn: Boolean(user),
  };
}

export type PermissionCheck = (permission: Permission | Permission[]) => boolean;
