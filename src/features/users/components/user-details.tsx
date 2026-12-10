"use client";

import Link from "next/link";
import { KeyRound, Pencil, ShieldCheck, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { USER_STATUS_LABELS, type UserStatusValue } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { User } from "@/features/users/types/user.types";
import type { PermissionGroup } from "@/features/permissions/types/permission.types";
import { useAuth } from "@/providers/auth-provider";
import { UserAvatar } from "@/features/users/components/user-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface UserDetailsProps {
  user: User & { permissions?: string[] };
  groups?: PermissionGroup[];
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleStatus?: () => void;
}

/** Groups permission strings (`module:action`) by module for a readable summary. */
export function summarisePermissions(permissions: string[], groups: PermissionGroup[] | undefined) {
  const byModule = new Map<string, Set<string>>();
  for (const permission of permissions) {
    const [module, action] = permission.split(".");
    if (!module || !action) continue;
    if (!byModule.has(module)) byModule.set(module, new Set());
    byModule.get(module)!.add(action);
  }
  return [...byModule.entries()].map(([module, actions]) => {
    const group = groups?.find((g) => g.module === module);
    return {
      module,
      label: group?.label ?? module,
      actions: [...actions].sort(),
      description: group?.description ?? null,
    };
  });
}

export function UserDetails({ user, groups, onEdit, onDelete, onToggleStatus }: UserDetailsProps) {
  const { user: currentUser } = useAuth();
  const isSelf = currentUser?.id === user.id;
  const canManage = currentUser?.role?.name === "Super Admin" && !isSelf && user.role?.name !== "Super Admin";
  const permissions = user.permissions ?? [];
  const modules = summarisePermissions(permissions, groups);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <DetailSection
          title="Account"
          description="Identity and sign-in details"
          actions={
            canManage && <div className="flex flex-wrap gap-2">
              <PermissionGuard permission={PERMISSIONS.USER_UPDATE}>
                <Button variant="outline" size="sm" onClick={onEdit} disabled={isSelf} title={isSelf ? "Edit your own profile from Settings" : undefined}>
                  <Pencil className="size-4" />
                  Edit
                </Button>
              </PermissionGuard>
              <PermissionGuard permission={PERMISSIONS.USER_UPDATE}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onToggleStatus}
                  disabled={isSelf}
                  title={isSelf ? "You cannot change your own status" : undefined}
                >
                  <KeyRound className="size-4" />
                  {user.status === "active" ? "Deactivate" : "Activate"}
                </Button>
              </PermissionGuard>
              <PermissionGuard permission={PERMISSIONS.USER_DELETE}>
                <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={onDelete} disabled={isSelf} title={isSelf ? "You cannot delete your own account" : undefined}>
                  <Trash2 className="size-4" />
                  Deactivate account
                </Button>
              </PermissionGuard>
            </div>
          }
        >
          <DetailList
            columns={2}
            items={[
              { label: "Full name", value: user.name },
              { label: "Email", value: user.email, copyable: true },
              { label: "Username", value: user.username },
              {
                label: "Status",
                value: <StatusBadge status={user.status} label={USER_STATUS_LABELS[user.status as UserStatusValue] ?? user.status} />,
              },
              {
                label: "Role",
                value: (
                  <Link href={`/roles/${user.roleId}/permissions`} className="hover:text-primary inline-flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5" />
                    {user.role?.name ?? "—"}
                  </Link>
                ),
              },
              { label: "Last login", value: user.lastLoginAt ? formatDate(user.lastLoginAt) : "Unavailable" },
              { label: "Created", value: formatDate(user.createdAt) },
              { label: "Updated", value: formatDate(user.updatedAt) },
            ]}
          />
        </DetailSection>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="text-muted-foreground size-4" />
              Access through role
            </CardTitle>
            <CardDescription>
              {user.role?.name ?? "This role"} grants {permissions.length} permission{permissions.length === 1 ? "" : "s"} across {modules.length} module{modules.length === 1 ? "" : "s"}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {modules.length === 0 ? (
              <p className="text-muted-foreground text-sm">This role has no permissions assigned.</p>
            ) : (
              modules.map((module) => (
                <div key={module.module} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{module.label}</p>
                    {module.description && <p className="text-muted-foreground text-xs">{module.description}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {module.actions.map((action) => (
                      <Badge key={action} variant="secondary" className="font-mono text-[10px]">
                        {action}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href={`/roles/${user.roleId}/permissions`}>Manage role permissions →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 text-center">
          <UserAvatar user={user} className="size-20" />
          <div>
            <p className="font-semibold">{user.name}</p>
            <p className="text-muted-foreground text-xs">{user.role?.name}</p>
          </div>
          {isSelf && <Badge variant="outline">This is you</Badge>}
          <dl className="w-full space-y-2 text-left text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd>{USER_STATUS_LABELS[user.status as UserStatusValue] ?? user.status}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Last login</dt>
              <dd>{user.lastLoginAt ? formatDate(user.lastLoginAt) : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Member since</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
