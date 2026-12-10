"use client";

import Link from "next/link";
import * as React from "react";
import { Plus } from "lucide-react";

import { USER_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useAuth } from "@/providers/auth-provider";
import { useRoleOptions } from "@/features/roles/hooks/use-roles";
import { useDeleteUser, useUpdateUserStatus, useUsers } from "@/features/users/hooks/use-users";
import { UserTable } from "@/features/users/components/user-table";
import { UserDialog } from "@/features/users/components/user-dialog";
import type { User } from "@/features/users/types/user.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type UserFilters = { search: string; status: string; roleId: string };

export default function UsersPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<UserFilters>({ search: "", status: "all", roleId: "all" });

  const { user: currentUser } = useAuth();
  const [dialog, setDialog] = React.useState<{ open: boolean; user: User | null }>({ open: false, user: null });
  const deleteUser = useDeleteUser();
  const updateStatus = useUpdateUserStatus();
  const { confirm, dialog: confirmDialog } = useConfirm();
  const { data: roleOptions } = useRoleOptions();

  const { data, isLoading, error, refetch } = useUsers({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "active" | "inactive" | "suspended") : undefined,
    roleId: filters.roleId !== "all" ? filters.roleId : undefined,
  });

  const handleToggleStatus = async (user: User) => {
    const next = user.status === "active" ? "inactive" : "active";
    await confirm({
      title: next === "active" ? `Reactivate ${user.name}?` : `Deactivate ${user.name}?`,
      description: next === "active" ? "They will be able to sign in again." : "They will no longer be able to sign in until reactivated.",
      confirmText: next === "active" ? "Reactivate" : "Deactivate",
      variant: next === "active" ? "default" : "destructive",
      onConfirm: () => updateStatus.mutateAsync({ id: user.id, input: { status: next } }).then(() => undefined),
    });
  };

  const handleDelete = async (user: User) => {
    await confirm({
      title: `Deactivate ${user.name}?`,
      description: "The user will be signed out and can be reactivated later.",
      confirmText: "Deactivate",
      variant: "destructive",
      onConfirm: () => deleteUser.mutateAsync(user.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Users"
        description="Team members who can sign in to StockFlow and what they can do."
        actions={
          currentUser?.role?.name === "Super Admin" && (
            <PermissionGuard permission={PERMISSIONS.USER_CREATE}>
              <Button asChild>
                <Link href="/users/new"><Plus className="size-4" />New user</Link>
              </Button>
            </PermissionGuard>
          )
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name, username or email…" />
            <Select value={filters.roleId} onValueChange={(value) => setFilter("roleId", value)}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {(roleOptions ?? []).map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(USER_STATUS_LABELS).filter((option) => option.value !== "suspended").map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <UserTable
              data={data?.data ?? []}
              isLoading={isLoading}
              currentUserId={currentUser?.id}
              onEdit={(user) => setDialog({ open: true, user })}
              onToggleStatus={(user) => void handleToggleStatus(user)}
              onDelete={(user) => void handleDelete(user)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="users"
          />
        </CardContent>
      </Card>

      <UserDialog open={dialog.open} user={dialog.user} onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))} />
      {confirmDialog}
    </div>
  );
}
