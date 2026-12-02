"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/providers/auth-provider";
import { useDeleteUser, useUpdateUserStatus, useUser } from "@/features/users/hooks/use-users";
import { usePermissionGroups } from "@/features/permissions/hooks/use-permissions";
import { UserDetails } from "@/features/users/components/user-details";
import { UserAvatar } from "@/features/users/components/user-table";
import { useConfirm } from "@/hooks/use-confirm";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";

export interface UserDetailsViewProps {
  userId: string;
}

/** User detail page body. */
export function UserDetailsView({ userId }: UserDetailsViewProps) {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { data: user, isLoading, error, refetch } = useUser(userId);
  const { data: groups } = usePermissionGroups();
  const deleteUser = useDeleteUser();
  const updateStatus = useUpdateUserStatus();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading user…" />;
  if (error || !user) {
    return <ErrorState error={error} title="User not found" onRetry={() => void refetch()} />;
  }

  const handleToggleStatus = async () => {
    const next = user.status === "active" ? "inactive" : "active";
    await confirm({
      title: next === "active" ? `Reactivate ${user.name}?` : `Deactivate ${user.name}?`,
      description: next === "active" ? "They will be able to sign in again." : "They will no longer be able to sign in until reactivated.",
      confirmText: next === "active" ? "Reactivate" : "Deactivate",
      variant: next === "active" ? "default" : "destructive",
      onConfirm: () => updateStatus.mutateAsync({ id: user.id, input: { status: next } }).then(() => undefined),
    });
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${user.name}?`,
      description: "Their account will be removed permanently. This cannot be undone.",
      confirmText: "Delete user",
      variant: "destructive",
      onConfirm: () => deleteUser.mutateAsync(user.id).then(() => undefined),
    });
    if (ok) {
      router.push("/users");
      router.refresh();
    }
  };

  // The public user record does not include permissions — derive them from the
  // current session only when viewing yourself; otherwise the role page shows them.
  const withPermissions = currentUser?.id === user.id ? { ...user, permissions: currentUser.permissions } : user;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <UserAvatar user={user} className="size-9" />
            {user.name}
          </span>
        }
        description={`${user.role?.name ?? "User"} · ${user.email}`}
        backHref="/users"
        backLabel="Back to users"
        badge={<StatusBadge status={user.status} />}
      />
      <UserDetails
        user={withPermissions}
        groups={groups}
        onEdit={() => router.push(`/users/${user.id}/edit`)}
        onDelete={() => void handleDelete()}
        onToggleStatus={() => void handleToggleStatus()}
      />
      {dialog}
    </div>
  );
}
