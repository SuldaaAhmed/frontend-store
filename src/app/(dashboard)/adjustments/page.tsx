"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { ADJUSTMENT_REASON_LABELS, ADJUSTMENT_STATUS_LABELS, ADJUSTMENT_TYPE_LABELS, optionsFromLabels, type AdjustmentReason, type AdjustmentStatus, type AdjustmentType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useAdjustments } from "@/features/adjustments/hooks/use-adjustments";
import { AdjustmentTable } from "@/features/adjustments/components/adjustment-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type AdjustmentFilters = { search: string; status: string; type: string; reason: string };

export default function AdjustmentsPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<AdjustmentFilters>({ search: "", status: "all", type: "all", reason: "all" });
  const dateRange = useDateRange();

  const { data, isLoading, error, refetch } = useAdjustments({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as AdjustmentStatus) : undefined,
    type: filters.type !== "all" ? (filters.type as AdjustmentType) : undefined,
    reason: filters.reason !== "all" ? (filters.reason as AdjustmentReason) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Adjustments"
        description="Stock corrections that need a second pair of eyes before inventory changes."
        actions={
          <PermissionGuard permission={PERMISSIONS.ADJUSTMENT_CREATE}>
            <Button asChild>
              <Link href="/adjustments/new">
                <Plus className="size-4" />
                Request adjustment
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
                {optionsFromLabels(ADJUSTMENT_STATUS_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.type} onValueChange={(value) => setFilter("type", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {optionsFromLabels(ADJUSTMENT_TYPE_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.reason} onValueChange={(value) => setFilter("reason", value)}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All reasons</SelectItem>
                {optionsFromLabels(ADJUSTMENT_REASON_LABELS).map((option) => (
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
            <AdjustmentTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="adjustments"
          />
        </CardContent>
      </Card>
    </div>
  );
}
