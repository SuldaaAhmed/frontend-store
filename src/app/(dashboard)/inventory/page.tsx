"use client";

import { useListParams } from "@/hooks/use-list-params";
import Link from "next/link";
import { useCategoryOptions } from "@/features/categories/hooks/use-categories";
import { useInventory } from "@/features/inventory/hooks/use-inventory";
import { InventoryTable } from "@/features/inventory/components/inventory-table";
import { InventorySummaryCards } from "@/features/inventory/components/inventory-summary-cards";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { ErrorState } from "@/components/shared/error-state";
import { INVENTORY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { AlertTriangle, PackageX } from "lucide-react";

type InventoryFilters = { search: string; status: string; categoryId: string };

export default function InventoryPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<InventoryFilters>({ search: "", status: "all", categoryId: "all" });

  const { data: categoryOptions } = useCategoryOptions();
  const { data, isLoading, error, refetch } = useInventory({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "in_stock" | "low_stock" | "out_of_stock") : undefined,
    categoryId: filters.categoryId !== "all" ? filters.categoryId : undefined,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Inventory"
        description="Live stock levels for every product, with valuation and reorder signals."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/inventory/low-stock">
                <AlertTriangle className="size-4" />
                Low stock
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/inventory/out-of-stock">
                <PackageX className="size-4" />
                Out of stock
              </Link>
            </Button>
          </>
        }
      />

      <InventorySummaryCards />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name or SKU…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by stock status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stock levels</SelectItem>
                {optionsFromLabels(INVENTORY_STATUS_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <InventoryTable data={data?.data ?? []} isLoading={isLoading} />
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
    </div>
  );
}
