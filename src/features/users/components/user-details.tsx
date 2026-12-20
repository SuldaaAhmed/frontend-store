"use client";

import { useState } from "react";
import Link from "next/link";
import { AtSign, Mail, Pencil, Power, PowerOff, ShieldCheck, Trash2 } from "lucide-react";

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
import { DetailList } from "@/components/shared/detail-list";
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

/* -------------------------------------------------------------------------- */
/* Presentation helpers                                                       */
/* -------------------------------------------------------------------------- */

const MODULES_COLLAPSED_COUNT = 6;

/** Colour encodes risk: read-only is calm, writes are warm, destructive is red. */
const TONE_READ = "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300";
const TONE_CREATE = "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
const TONE_UPDATE = "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
const TONE_DELETE = "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300";
const TONE_NEUTRAL = "border-border bg-muted text-muted-foreground";

const ACTION_TONES: Record<string, string> = {
  view: TONE_READ,
  read: TONE_READ,
  list: TONE_READ,
  create: TONE_CREATE,
  update: TONE_UPDATE,
  edit: TONE_UPDATE,
  delete: TONE_DELETE,
};

function actionTone(action: string) {
  return ACTION_TONES[action.toLowerCase()] ?? TONE_NEUTRAL;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-muted/50 rounded-lg px-3 py-2.5">
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{label}</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function UserDetails({ user, groups, onEdit, onDelete, onToggleStatus }: UserDetailsProps) {
  const { user: currentUser } = useAuth();
  const [showAllModules, setShowAllModules] = useState(false);

  const isSelf = currentUser?.id === user.id;
  const canManage = currentUser?.role?.name === "Super Admin" && !isSelf && user.role?.name !== "Super Admin";
  const isActive = user.status === "active";

  const permissions = user.permissions ?? [];
  const modules = summarisePermissions(permissions, groups);
  const hiddenCount = Math.max(modules.length - MODULES_COLLAPSED_COUNT, 0);
  const visibleModules = showAllModules ? modules : modules.slice(0, MODULES_COLLAPSED_COUNT);

  const roleName = user.role?.name ?? "No role";
  const roleHref = `/roles/${user.roleId}/permissions`;
  const statusLabel = USER_STATUS_LABELS[user.status as UserStatusValue] ?? user.status;

  return (
    <div className="space-y-6">
      {/* Identity + primary actions */}
      <Card>
        <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <UserAvatar user={user} className="size-16 shrink-0" />
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-semibold tracking-tight">{user.name}</h2>
                {isSelf && <Badge variant="outline">This is you</Badge>}
              </div>

              <div className="text-muted-foreground flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:gap-x-4">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 shrink-0" aria-hidden />
                  {user.email}
                </span>
                {user.username && (
                  <span className="inline-flex items-center gap-1.5">
                    <AtSign className="size-3.5 shrink-0" aria-hidden />
                    {user.username}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <StatusBadge status={user.status} label={statusLabel} />
                <Link href={roleHref} className="focus-visible:ring-ring/50 rounded-md outline-none focus-visible:ring-[3px]">
                  <Badge variant="secondary" className="gap-1.5">
                    <ShieldCheck className="size-3" aria-hidden />
                    {roleName}
                  </Badge>
                </Link>
              </div>
            </div>
          </div>

          {canManage ? (
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <PermissionGuard permission={PERMISSIONS.USER_UPDATE}>
                <>
                  <Button size="sm" onClick={onEdit}>
                    <Pencil className="size-4" />
                    Edit user
                  </Button>
                  <Button variant="outline" size="sm" onClick={onToggleStatus}>
                    {isActive ? <PowerOff className="size-4" /> : <Power className="size-4" />}
                    {isActive ? "Deactivate user" : "Activate user"}
                  </Button>
                </>
              </PermissionGuard>
            </div>
          ) : isSelf ? (
            <p className="text-muted-foreground max-w-52 text-xs sm:text-right">Edit your own profile from Settings.</p>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Account details</CardTitle>
              <CardDescription>Identity and sign-in information</CardDescription>
            </CardHeader>
            <CardContent>
              <DetailList
                columns={2}
                items={[
                  { label: "Full name", value: user.name },
                  { label: "Username", value: user.username },
                  { label: "Email", value: user.email, copyable: true },
                  { label: "Last login", value: user.lastLoginAt ? formatDate(user.lastLoginAt) : "Unavailable" },
                  { label: "Created", value: formatDate(user.createdAt) },
                  { label: "Updated", value: formatDate(user.updatedAt) },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Access</CardTitle>
              <CardDescription>
                {roleName} grants {permissions.length} permission{permissions.length === 1 ? "" : "s"} across {modules.length} module
                {modules.length === 1 ? "" : "s"}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {modules.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 py-8 text-center">
                  <ShieldCheck className="text-muted-foreground size-6" aria-hidden />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">This role has no permissions yet</p>
                    <p className="text-muted-foreground text-xs">Users with this role can sign in but cannot open any module.</p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={roleHref}>Assign permissions</Link>
                  </Button>
                </div>
              ) : (
                <>
                  <ul className="divide-y rounded-lg border">
                    {visibleModules.map((module) => (
                      <li
                        key={module.module}
                        className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{module.label}</p>
                          {module.description && <p className="text-muted-foreground text-xs">{module.description}</p>}
                        </div>
                        <div className="flex flex-wrap gap-1.5 sm:max-w-[55%] sm:justify-end">
                          {module.actions.map((action) => (
                            <Badge key={action} variant="outline" className={`text-xs capitalize ${actionTone(action)}`}>
                              {action}
                            </Badge>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>

                  {hiddenCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground mt-3"
                      aria-expanded={showAllModules}
                      onClick={() => setShowAllModules((open) => !open)}
                    >
                      {showAllModules ? "Show fewer modules" : `Show ${hiddenCount} more module${hiddenCount === 1 ? "" : "s"}`}
                    </Button>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Access summary</CardTitle>
              <CardDescription>Inherited from the {roleName} role</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Permissions" value={permissions.length} />
                <Stat label="Modules" value={modules.length} />
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={roleHref}>Manage role permissions</Link>
              </Button>
            </CardContent>
          </Card>

          {canManage && (
            <PermissionGuard permission={PERMISSIONS.USER_DELETE}>
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger zone</CardTitle>
                  <CardDescription>Remove this user&apos;s account from the system.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive w-full"
                    onClick={onDelete}
                  >
                    <Trash2 className="size-4" />
                    Delete user
                  </Button>
                </CardContent>
              </Card>
            </PermissionGuard>
          )}
        </div>
      </div>
    </div>
  );
}

