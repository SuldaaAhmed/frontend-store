"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { VERIFICATION_STATUS_LABELS, VERIFICATION_TYPE_LABELS, optionsFromLabels, type VerificationStatus, type VerificationType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useVerifications } from "@/features/verification/hooks/use-verification";
import { VerificationTable } from "@/features/verification/components/verification-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type VerificationFilters = { search: string; status: string; type: string };

export default function VerificationPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<VerificationFilters>({ search: "", status: "all", type: "all" });
  const dateRange = useDateRange();

  const { data, isLoading, error, refetch } = useVerifications({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as VerificationStatus) : undefined,
    type: filters.type !== "all" ? (filters.type as VerificationType) : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  const pending = (data?.data ?? []).filter((record) => record.status === "pending").length;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Verification"
        description="Double-check stock operations by physically counting goods against what was recorded."
        actions={
          <PermissionGuard permission={PERMISSIONS.VERIFICATION_CREATE}>
            <Button asChild>
              <Link href="/verification/new">
                <Plus className="size-4" />
                Request verification
              </Link>
            </Button>
          </PermissionGuard>
        }
        badge={pending > 0 && filters.status === "all" ? <span className="bg-warning/15 text-warning rounded-full px-2.5 py-0.5 text-xs font-medium">{pending} pending on this page</span> : undefined}
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search reference, product or related record…" />
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(VERIFICATION_STATUS_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.type} onValueChange={(value) => setFilter("type", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {optionsFromLabels(VERIFICATION_TYPE_LABELS).map((option) => (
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
            <VerificationTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="verifications"
          />
        </CardContent>
      </Card>
    </div>
  );
}
