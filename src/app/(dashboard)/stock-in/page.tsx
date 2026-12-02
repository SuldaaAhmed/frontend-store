"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { MOVEMENT_STATUS_LABELS, STOCK_IN_TYPE_LABELS, optionsFromLabels, type MovementStatus, type StockInType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useDateRange } from "@/hooks/use-date-range";
import { useDeleteStockIn, useStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { StockInTable } from "@/features/stock-in/components/stock-in-table";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type StockInFilters = { search: string; type: string; status: string };

export default function StockInPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<StockInFilters>({ search: "", type: "all", status: "all" });
  const dateRange = useDateRange();

  const deleteStockIn = useDeleteStockIn();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useStockIn({
    page,
    limit,
    search: filters.search || undefined,
    type: filters.type !== "all" ? (filters.type as StockInType) : undefined,
    status: filters.status !== "all" ? (filters.status as MovementStatus) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  const handleDelete = async (record: StockInRecord) => {
    await confirm({
      title: `Delete ${record.reference}?`,
      description: "This removes the record but does not reverse the stock it added.",
      confirmText: "Delete record",
      variant: "destructive",
      onConfirm: () => deleteStockIn.mutateAsync(record.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Stock In"
        description="Everything that has entered your inventory: purchases, returns, transfers and opening balances."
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
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, product or supplier…" />
            <Select value={filters.type} onValueChange={(value) => setFilter("type", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {optionsFromLabels(STOCK_IN_TYPE_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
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
                {optionsFromLabels(MOVEMENT_STATUS_LABELS).map((option) => (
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
            <StockInTable data={data?.data ?? []} isLoading={isLoading} onDelete={(record) => void handleDelete(record)} />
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
      {confirmDialog}
    </div>
  );
}
