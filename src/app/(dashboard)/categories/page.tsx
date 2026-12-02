"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useCategories, useDeleteCategory } from "@/features/categories/hooks/use-categories";
import { CategoryTable } from "@/features/categories/components/category-table";
import { CategoryDialog } from "@/features/categories/components/category-dialog";
import type { Category } from "@/features/categories/types/category.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type CategoryFilters = { search: string; status: string };

export default function CategoriesPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<CategoryFilters>({ search: "", status: "all" });

  const [dialog, setDialog] = React.useState<{ open: boolean; category: Category | null }>({ open: false, category: null });
  const deleteCategory = useDeleteCategory();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useCategories({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "active" | "inactive") : undefined,
  });

  const handleDelete = async (category: Category) => {
    await confirm({
      title: `Delete "${category.name}"?`,
      description:
        category.productCount > 0
          ? `This category still has ${category.productCount} product(s). Reassign them before deleting.`
          : "This action cannot be undone.",
      confirmText: "Delete category",
      variant: "destructive",
      onConfirm: () => deleteCategory.mutateAsync(category.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Categories"
        description="Organise your catalogue into categories for easier filtering and reporting."
        actions={
          <PermissionGuard permission={PERMISSIONS.CATEGORY_CREATE}>
            <Button type="button" onClick={() => setDialog({ open: true, category: null })}>
              <Plus className="size-4" />
              New category
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search categories…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(ENTITY_STATUS_LABELS).map((option) => (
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
            <CategoryTable
              data={data?.data ?? []}
              isLoading={isLoading}
              onEdit={(category) => setDialog({ open: true, category })}
              onDelete={(category) => void handleDelete(category)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="categories"
          />
        </CardContent>
      </Card>

      <CategoryDialog
        open={dialog.open}
        category={dialog.category}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
      />
      {confirmDialog}
    </div>
  );
}
