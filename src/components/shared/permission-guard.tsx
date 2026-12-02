"use client";

import * as React from "react";
import { Lock } from "lucide-react";

import { usePermissions } from "@/hooks/use-permissions";
import type { Permission } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

export interface PermissionGuardProps {
  /** Any of these permissions grants access (or all, when `mode="all"`). */
  permission: Permission | Permission[];
  mode?: "any" | "all";
  /** Rendered instead of `children` when access is denied. Defaults to nothing. */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/** Conditionally renders children based on the current user's permissions. */
export function PermissionGuard({ permission, mode = "any", fallback = null, children }: PermissionGuardProps) {
  const { hasPermission, hasAllPermissions } = usePermissions();
  const allowed =
    mode === "all"
      ? hasAllPermissions(Array.isArray(permission) ? permission : [permission])
      : hasPermission(permission);
  return <>{allowed ? children : fallback}</>;
}

export interface PermissionDeniedProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

/** Stand-alone "access restricted" screen. */
export function PermissionDenied({
  title = "You don't have access to this page",
  description = "Contact an administrator if you believe this is a mistake.",
  action,
}: PermissionDeniedProps) {
  return (
    <EmptyState
      icon={<Lock className="size-6" />}
      title={title}
      description={description}
      className="py-24"
      action={
        action ?? (
          <Button type="button" variant="outline" size="sm" onClick={() => window.history.back()}>
            Go back
          </Button>
        )
      }
    />
  );
}

/** Page-level guard: wraps a whole route and shows a denied screen. */
export function PermissionGate({
  permission,
  mode = "any",
  children,
}: Omit<PermissionGuardProps, "fallback">) {
  return (
    <PermissionGuard
      permission={permission}
      mode={mode}
      fallback={<PermissionDenied />}
    >
      {children}
    </PermissionGuard>
  );
}
