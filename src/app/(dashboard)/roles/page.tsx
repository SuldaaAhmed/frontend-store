"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useDeleteRole, useRoles } from "@/features/roles/hooks/use-roles";
import { RoleTable } from "@/features/roles/components/role-table";
import { RoleDialog } from "@/features/roles/components/role-dialog";
import type { Role } from "@/features/roles/types/role.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type RoleFilters = { search: string };

export default function RolesPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<RoleFilters>({ search: "" });

  const [dialog, setDialog] = React.useState<{ open: boolean; role: Role | null }>({ open: false, role: null });
  const deleteRole = useDeleteRole();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useRoles({ page, limit, search: filters.search || undefined });

  const handleDelete = async (role: Role) => {
    if (role.isSystem) return;
    const ok = await confirm({
      title: `Delete "${role.name}"?`,
      description:
        role.userCount > 0
          ? `${role.userCount} user(s) still have this role. Reassign them first.`
          : "This cannot be undone.",
      confirmText: "Delete role",
      variant: "destructive",
      onConfirm: () => deleteRole.mutateAsync(role.id).then(() => undefined),
    });
    return ok;
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Roles"
        description="Bundle permissions into roles and assign them to users."
        actions={
          <PermissionGuard permission={PERMISSIONS.ROLE_CREATE}>
            <Button type="button" onClick={() => setDialog({ open: true, role: null })}>
              <Plus className="size-4" />
              New role
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search roles…" />
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <RoleTable
              data={data?.data ?? []}
              isLoading={isLoading}
              onEdit={(role) => setDialog({ open: true, role })}
              onDelete={(role) => void handleDelete(role)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="roles"
          />
        </CardContent>
      </Card>

      <RoleDialog open={dialog.open} role={dialog.role} onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))} />
      {confirmDialog}
    </div>
  );
}
