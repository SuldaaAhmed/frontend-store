"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { RESERVATION_STATUS_LABELS, optionsFromLabels, type ReservationStatus } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useReservations } from "@/features/reservations/hooks/use-reservations";
import { ReservationTable } from "@/features/reservations/components/reservation-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type ReservationFilters = { search: string; status: string };

export default function ReservationsPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<ReservationFilters>({ search: "", status: "all" });
  const dateRange = useDateRange();

  const { data, isLoading, error, refetch } = useReservations({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as ReservationStatus) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Reservations"
        description="Stock set aside for a customer until a given date. Fulfilling a reservation deducts it from inventory."
        actions={
          <PermissionGuard permission={PERMISSIONS.RESERVATION_CREATE}>
            <Button asChild>
              <Link href="/reservations/new">
                <Plus className="size-4" />
                New reservation
              </Link>
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, product or customer…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(RESERVATION_STATUS_LABELS).map((option) => (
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
            <ReservationTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="reservations"
          />
        </CardContent>
      </Card>
    </div>
  );
}
