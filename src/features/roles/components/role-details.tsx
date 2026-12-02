"use client";

import Link from "next/link";
import { Pencil, ShieldCheck, Trash2, UserCog } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { PERMISSIONS } from "@/lib/permissions";
import type { Role } from "@/features/roles/types/role.types";
import type { PermissionGroup } from "@/features/permissions/types/permission.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface RoleDetailsProps {
  role: Role;
  groups?: PermissionGroup[];
  onEdit?: () => void;
  onDelete?: () => void;
}

export function summariseRolePermissions(permissions: string[], groups: PermissionGroup[] | undefined) {
  const byModule = new Map<string, string[]>();
  for (const permission of permissions) {
    const [module, action] = permission.split(":");
    if (!module || !action) continue;
    byModule.set(module, [...(byModule.get(module) ?? []), action]);
  }
  return [...byModule.entries()]
    .map(([module, actions]) => {
      const group = groups?.find((g) => g.module === module);
      return { module, label: group?.label ?? module, actions: actions.sort(), description: group?.description ?? null };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function RoleDetails({ role, groups, onEdit, onDelete }: RoleDetailsProps) {
  const modules = summariseRolePermissions(role.permissions, groups);

  return (
    <div className="space-y-6">
      <StatCardGrid className="lg:grid-cols-3">
        <StatCard title="Users with this role" value={role.userCount} icon={UserCog} tone="primary" to={`/users?roleId=${role.id}`} />
        <StatCard title="Permissions granted" value={role.permissions.length} icon={ShieldCheck} tone="info" hint={`across ${modules.length} module${modules.length === 1 ? "" : "s"}`} />
        <StatCard title="Type" value={role.isSystem ? <Badge variant="outline">System role</Badge> : <Badge variant="secondary">Custom role</Badge>} hint={role.isSystem ? "Cannot be deleted" : "Can be edited or deleted"} />
      </StatCardGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DetailSection
            title="Role details"
            description="Identity and scope of this role"
            actions={
              <div className="flex gap-2">
                <PermissionGuard permission={PERMISSIONS.ROLE_UPDATE}>
                  <Button variant="outline" size="sm" onClick={onEdit} disabled={role.isSystem}>
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                </PermissionGuard>
                <PermissionGuard permission={PERMISSIONS.ROLE_DELETE}>
                  <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={onDelete} disabled={role.isSystem}>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </PermissionGuard>
              </div>
            }
          >
            <DetailList
              columns={2}
              items={[
                { label: "Name", value: role.name },
                { label: "Kind", value: role.isSystem ? "System" : "Custom" },
                { label: "Description", value: role.description, span: 2 },
                { label: "Created", value: formatDate(role.createdAt) },
                { label: "Updated", value: formatDate(role.updatedAt) },
              ]}
            />
          </DetailSection>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCog className="text-muted-foreground size-4" />
              {role.name}
            </CardTitle>
            <CardDescription>{role.userCount} user{role.userCount === 1 ? "" : "s"} assigned</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/users?roleId=${role.id}`}>View users</Link>
            </Button>
            <PermissionGuard permission={PERMISSIONS.ROLE_UPDATE}>
              <Button asChild variant="outline" size="sm">
                <Link href={`/roles/${role.id}/permissions`}>
                  <ShieldCheck className="size-4" />
                  Manage permissions
                </Link>
              </Button>
            </PermissionGuard>
            <StatusBadge status={role.isSystem ? "active" : "active"} label={role.isSystem ? "Protected" : "Editable"} className="mt-1 justify-center" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Permissions</CardTitle>
          <CardDescription>What users with this role can do</CardDescription>
          <CardAction>
            <PermissionGuard permission={PERMISSIONS.ROLE_UPDATE}>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/roles/${role.id}/permissions`}>Edit permissions</Link>
              </Button>
            </PermissionGuard>
          </CardAction>
        </CardHeader>
        <CardContent>
          {modules.length === 0 ? (
            <p className="text-muted-foreground text-sm">No permissions assigned to this role yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {modules.map((module) => (
                <div key={module.module} className="rounded-lg border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{module.label}</p>
                    <Badge variant="secondary">{module.actions.length}</Badge>
                  </div>
                  {module.description && <p className="text-muted-foreground mb-2 text-xs">{module.description}</p>}
                  <div className="flex flex-wrap gap-1">
                    {module.actions.map((action) => (
                      <Badge key={action} variant="outline" className="font-mono text-[10px]">
                        {action.replace(/_/g, " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
