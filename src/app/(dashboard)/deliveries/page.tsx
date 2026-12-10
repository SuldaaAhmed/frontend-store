"use client";

import { Truck } from "lucide-react";
import Link from "next/link";

import { DELIVERY_STATUS_LABELS, optionsFromLabels, type DeliveryStatus } from "@/lib/constants";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useDeliveries, useDeliveryStaffOptions } from "@/features/deliveries/hooks/use-deliveries";
import { DeliveryTable } from "@/features/deliveries/components/delivery-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { ErrorState } from "@/components/shared/error-state";

type DeliveryFilters = { search: string; status: string; deliveryStaffId: string };

export default function DeliveriesPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<DeliveryFilters>({ search: "", status: "all", deliveryStaffId: "all" });
  const dateRange = useDateRange();
  const { data: staffOptions } = useDeliveryStaffOptions(false);

  const { data, isLoading, error, refetch } = useDeliveries({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as DeliveryStatus) : undefined,
    deliveryStaffId: filters.deliveryStaffId !== "all" ? filters.deliveryStaffId : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Deliveries"
        description="Track orders on the road — assign riders, follow progress and record outcomes."
        actions={
          <Button asChild variant="outline">
            <Link href="/deliveries/delivery-staff">
              <Truck className="size-4" />
              Delivery staff
            </Link>
          </Button>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, customer or rider…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(DELIVERY_STATUS_LABELS).filter(({ value }) => ["in_transit", "delivered", "failed"].includes(value)).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.deliveryStaffId} onValueChange={(value) => setFilter("deliveryStaffId", value)}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by rider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All riders</SelectItem>
                {(staffOptions ?? []).map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter value={dateRange.value} onChange={dateRange.onChange} />
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <DeliveryTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="deliveries"
          />
        </CardContent>
      </Card>
    </div>
  );
}
