"use client";

import * as React from "react";
import { Loader2, Save, ShieldCheck } from "lucide-react";

import { useAuth } from "@/providers/auth-provider";
import { PERMISSIONS } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { Role } from "@/features/roles/types/role.types";
import { useRolePermissions, useUpdateRolePermissions } from "@/features/roles/hooks/use-roles";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface RolePermissionsEditorProps {
  role: Role;
  className?: string;
  onSave?: () => void;
}

/** Standalone permission editor for a role (used on `/roles/[id]/permissions`). */
export function RolePermissionsEditor({ role, className, onSave }: RolePermissionsEditorProps) {
  const { user, hasPermission } = useAuth();
  const { data: stored, isLoading, error, refetch } = useRolePermissions(role.id);
  const updatePermissions = useUpdateRolePermissions();
  const [draft, setDraft] = React.useState<string[] | null>(null);

  const server = stored ?? role.permissions ?? [];
  const current = draft ?? server;
  const dirty = draft !== null && (draft.length !== server.length || draft.some((p) => !server.includes(p)));

  const handleSave = async () => {
    if (!dirty || !draft) return;
    await updatePermissions.mutateAsync({ id: role.id, input: { permissions: draft } });
    setDraft(null);
    onSave?.();
  };

  const locked = role.isSystem || user?.role?.name !== "Super Admin" || !hasPermission(PERMISSIONS.ROLE_MANAGE);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="text-muted-foreground size-4" />
          Permissions for {role.name}
        </CardTitle>
        <CardDescription>
          {locked ? "You can view the permissions assigned to this role." : "Tick the actions users with this role should be allowed to perform."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant={current.length > 0 ? "secondary" : "outline"}>{current.length} selected</Badge>
          {role.userCount > 0 && <span className="text-muted-foreground text-xs">· affects {role.userCount} user{role.userCount === 1 ? "" : "s"}</span>}
          {error && (
            <button type="button" onClick={() => void refetch()} className="text-destructive text-xs underline underline-offset-2">
              Failed to load latest permissions — retry
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <PermissionMatrix
            value={current}
            onChange={(permissions) => setDraft(permissions)}
            disabled={locked}
            disabledReason="Read only — cannot be modified"
          />
        )}

        {!locked && (
          <div className="flex items-center justify-between gap-3 border-t pt-4">
            <p className="text-muted-foreground text-xs">
              {dirty ? "You have unsaved changes." : "All changes saved."}
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" disabled={!dirty || updatePermissions.isPending} onClick={() => setDraft(null)}>
                Reset
              </Button>
              <Button type="button" size="sm" disabled={!dirty || updatePermissions.isPending} onClick={() => void handleSave()} className={cn(dirty && "ring-2 ring-primary/30")}>
                {updatePermissions.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                Save permissions
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
