"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useCategoryOptions } from "@/features/categories/hooks/use-categories";
import { useProducts, useDeleteProduct } from "@/features/products/hooks/use-products";
import { ProductTable } from "@/features/products/components/product-table";
import { ProductDialog } from "@/features/products/components/product-dialog";
import type { Product } from "@/features/products/types/product.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type ProductFilters = { search: string; status: string; categoryId: string; stockStatus: string };

export default function ProductsPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<ProductFilters>({ search: "", status: "all", categoryId: "all", stockStatus: "all" });

  const [dialog, setDialog] = React.useState<{ open: boolean; product: Product | null }>({ open: false, product: null });
  const deleteProduct = useDeleteProduct();
  const { confirm, dialog: confirmDialog } = useConfirm();
  const { data: categoryOptions } = useCategoryOptions();

  const { data, isLoading, error, refetch } = useProducts({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "active" | "inactive") : undefined,
    categoryId: filters.categoryId !== "all" ? filters.categoryId : undefined,
    stockStatus: filters.stockStatus !== "all" ? (filters.stockStatus as "in_stock" | "low_stock" | "out_of_stock") : undefined,
  });

  const handleDelete = async (product: Product) => {
    await confirm({
      title: `Delete "${product.name}"?`,
      description: "This will permanently remove the product and its stock history.",
      confirmText: "Delete product",
      variant: "destructive",
      onConfirm: () => deleteProduct.mutateAsync(product.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Products"
        description="Manage your catalogue: pricing, stock levels and suppliers."
        actions={
          <PermissionGuard permission={PERMISSIONS.PRODUCT_CREATE}>
            <Button type="button" onClick={() => setDialog({ open: true, product: null })}>
              <Plus className="size-4" />
              New product
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name or SKU…" />
            <Select value={filters.categoryId} onValueChange={(value) => setFilter("categoryId", value)}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {(categoryOptions ?? []).map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.stockStatus} onValueChange={(value) => setFilter("stockStatus", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by stock level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stock levels</SelectItem>
                <SelectItem value="in_stock">In stock</SelectItem>
                <SelectItem value="low_stock">Low stock</SelectItem>
                <SelectItem value="out_of_stock">Out of stock</SelectItem>
              </SelectContent>
            </Select>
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
            <ProductTable
              data={data?.data ?? []}
              isLoading={isLoading}
              onEdit={(product) => setDialog({ open: true, product })}
              onDelete={(product) => void handleDelete(product)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="products"
          />
        </CardContent>
      </Card>

      <ProductDialog
        open={dialog.open}
        product={dialog.product}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
      />
      {confirmDialog}
    </div>
  );
}
