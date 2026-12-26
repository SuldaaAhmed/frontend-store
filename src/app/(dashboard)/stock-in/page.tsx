
"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import {
  STOCK_IN_TYPE_LABELS,
  optionsFromLabels,
  type StockInType,
} from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useDateRange } from "@/hooks/use-date-range";
import { useStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { StockInTable } from "@/features/stock-in/components/stock-in-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type StockInFilters = {
  search: string;
  type: string;
};

export default function StockInPage() {
  const {
    filters,
    setFilter,
    resetFilters,
    activeFilterCount,
    page,
    setPage,
    limit,
    setLimit,
  } = useListParams<StockInFilters>({
    search: "",
    type: "all",
  });

  const dateRange = useDateRange();

  const { data, isLoading, error, refetch } = useStockIn({
    page,
    limit,
    search: filters.search || undefined,
    type:
      filters.type !== "all"
        ? (filters.type as StockInType)
        : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Stock In"
        description="Completed stock received into your inventory: new stock, customer returns, transfers and opening balances."
        actions={
          <PermissionGuard permission={PERMISSIONS.STOCK_IN_CREATE}>
            <Button asChild>
              <Link href="/stock-in/new">
                <Plus className="size-4" />
                Record stock in
              </Link>
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar
            onReset={() => { resetFilters(); dateRange.clear(); }}
            activeCount={
              activeFilterCount + (dateRange.isActive ? 1 : 0)
            }
          >
            <SearchInput
              value={filters.search}
              onChange={(value) => setFilter("search", value)}
              placeholder="Search reference, invoice, product, supplier, sender, driver or plate..."
            />

            <Select
              value={filters.type}
              onValueChange={(value) => setFilter("type", value)}
            >
              <SelectTrigger
                size="sm"
                className="w-40"
                aria-label="Filter by type"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All types</SelectItem>

                {optionsFromLabels(STOCK_IN_TYPE_LABELS).map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <DateRangeFilter
              value={dateRange.value}
              onChange={(range) => { dateRange.onChange(range); setPage(1); }}
            />
          </FilterBar>

          {error ? (
            <ErrorState
              error={error}
              onRetry={() => void refetch()}
            />
          ) : (
            <StockInTable
              data={data?.data ?? []}
              isLoading={isLoading}
            />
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
