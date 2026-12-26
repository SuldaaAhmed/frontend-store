"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { STOCK_OUT_TYPE_LABELS, optionsFromLabels, type StockOutType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useDeleteStockOut, useStockOut } from "@/features/stock-out/hooks/use-stock-out";
import { StockOutTable } from "@/features/stock-out/components/stock-out-table";
import { stockOutStatusLabels, type StockOutStatus, type StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type StockOutFilters = { search: string; type: string; status: string };

export default function StockOutPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<StockOutFilters>({ search: "", type: "all", status: "all" });
  const dateRange = useDateRange();

  const deleteStockOut = useDeleteStockOut();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useStockOut({
    page,
    limit,
    search: filters.search || undefined,
    type: filters.type !== "all" ? (filters.type as StockOutType) : undefined,
    status: filters.status !== "all" ? (filters.status as StockOutStatus) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  const handleDelete = async (record: StockOutRecord) => {
    await confirm({
      title: `Delete ${record.reference}?`,
      description: "This removes the record but does not return the stock it deducted.",
      confirmText: "Delete record",
      variant: "destructive",
      onConfirm: () => deleteStockOut.mutateAsync(record.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Stock Out"
        description="Everything that has left your inventory: credit and cash sales, samples, transfers and deliveries."
        actions={
          <PermissionGuard permission={PERMISSIONS.STOCK_OUT_CREATE}>
            <Button asChild>
              <Link href="/stock-out/new">
                <Plus className="size-4" />
                Issue stock
              </Link>
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={() => { resetFilters(); dateRange.clear(); }} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, invoice, product or customer…" />
            <Select value={filters.type} onValueChange={(value) => setFilter("type", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {optionsFromLabels(STOCK_OUT_TYPE_LABELS).filter(({ value }) => value !== "delivery").map((option) => (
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
                {optionsFromLabels(stockOutStatusLabels).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter value={dateRange.value} onChange={(range) => { dateRange.onChange(range); setPage(1); }} />
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <StockOutTable data={data?.data ?? []} isLoading={isLoading} onDelete={(record) => void handleDelete(record)} />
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
