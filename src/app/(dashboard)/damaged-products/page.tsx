"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { DAMAGED_CAUSE_LABELS, DAMAGED_STATUS_LABELS, optionsFromLabels, type DamagedCause, type DamagedStatus } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useDamagedProducts } from "@/features/damaged-products/hooks/use-damaged-products";
import { DamagedProductTable } from "@/features/damaged-products/components/damaged-product-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type DamagedFilters = { search: string; status: string; cause: string };

export default function DamagedProductsPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<DamagedFilters>({ search: "", status: "all", cause: "all" });
  const dateRange = useDateRange();

  const { data, isLoading, error, refetch } = useDamagedProducts({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as DamagedStatus) : undefined,
    cause: filters.cause !== "all" ? (filters.cause as DamagedCause) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Damaged Products"
        description="Track broken, expired and spoiled stock from report to write-off and disposal."
        actions={
          <PermissionGuard permission={PERMISSIONS.DAMAGED_PRODUCT_CREATE}>
            <Button asChild>
              <Link href="/damaged-products/new">
                <Plus className="size-4" />
                Report damage
              </Link>
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, product or SKU…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(DAMAGED_STATUS_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.cause} onValueChange={(value) => setFilter("cause", value)}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by cause">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All causes</SelectItem>
                {optionsFromLabels(DAMAGED_CAUSE_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter value={dateRange.value} onChange={dateRange.onChange} />
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <DamagedProductTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="records"
          />
        </CardContent>
      </Card>
    </div>
  );
}
