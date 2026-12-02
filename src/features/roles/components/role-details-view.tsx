"use client";

import { useRouter } from "next/navigation";

import { useDeleteRole, useRole } from "@/features/roles/hooks/use-roles";
import { usePermissionGroups } from "@/features/permissions/hooks/use-permissions";
import { RoleDetails } from "@/features/roles/components/role-details";
import { useConfirm } from "@/hooks/use-confirm";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface RoleDetailsViewProps {
  roleId: string;
}

/** Role detail page body. */
export function RoleDetailsView({ roleId }: RoleDetailsViewProps) {
  const router = useRouter();
  const { data: role, isLoading, error, refetch } = useRole(roleId);
  const { data: groups } = usePermissionGroups();
  const deleteRole = useDeleteRole();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading role…" />;
  if (error || !role) {
    return <ErrorState error={error} title="Role not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    if (role.isSystem) return;
    const ok = await confirm({
      title: `Delete "${role.name}"?`,
      description:
        role.userCount > 0
          ? `${role.userCount} user(s) still have this role. Reassign them first.`
          : "Users assigned to this role will lose access. This cannot be undone.",
      confirmText: "Delete role",
      variant: "destructive",
      onConfirm: () => deleteRole.mutateAsync(role.id).then(() => undefined),
    });
    if (ok) {
      router.push("/roles");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={role.name}
        description={role.description ?? undefined}
        backHref="/roles"
        backLabel="Back to roles"
        badge={role.isSystem ? <span className="text-muted-foreground text-xs">System role</span> : undefined}
      />
      <RoleDetails role={role} groups={groups} onEdit={() => router.push(`/roles/${role.id}/edit`)} onDelete={() => void handleDelete()} />
      {dialog}
    </div>
  );
}
