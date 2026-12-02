"use client";

import { Activity } from "lucide-react";

import { ACTIVITY_ACTION_LABELS, ACTIVITY_ACTIONS, optionsFromLabels, type ActivityAction } from "@/lib/constants";
import { useListParams } from "@/hooks/use-list-params";
import { useDateRange } from "@/hooks/use-date-range";
import { useAuth } from "@/providers/auth-provider";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { useActivityLogs } from "@/features/activity-logs/hooks/use-activity-logs";
import { ActivityLogTable } from "@/features/activity-logs/components/activity-log-table";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { ErrorState } from "@/components/shared/error-state";

type ActivityFilters = { search: string; action: string; entity: string; mine: string };

const ENTITY_OPTIONS = [
  "product",
  "category",
  "customer",
  "user",
  "role",
  "stock_in",
  "stock_out",
  "delivery",
  "verification",
  "reservation",
  "adjustment",
  "damaged_product",
  "notification",
  "settings",
  "auth",
];

export default function ActivityLogsPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<ActivityFilters>({ search: "", action: "all", entity: "all", mine: "all" });
  const dateRange = useDateRange();
  const { user } = useAuth();

  const { data, isLoading, error, refetch } = useActivityLogs({
    page,
    limit,
    search: filters.search || undefined,
    action: filters.action !== "all" ? (filters.action as ActivityAction) : undefined,
    entity: filters.entity !== "all" ? filters.entity : undefined,
    userId: filters.mine === "me" ? user?.id : undefined,
    from: dateRange.from,
    to: dateRange.to,
  });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Activity Logs"
        description="A complete audit trail of who did what, when — across every module."
        badge={<span className="bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs"><Activity className="size-3" />{data?.meta.total ?? 0} events</span>}
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount + (dateRange.isActive ? 1 : 0)}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search description or user…" />
            <Select value={filters.action} onValueChange={(value) => setFilter("action", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by action">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                {ACTIVITY_ACTIONS.map((action) => (
                  <SelectItem key={action} value={action}>
                    {ACTIVITY_ACTION_LABELS[action]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.entity} onValueChange={(value) => setFilter("entity", value)}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by module">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All modules</SelectItem>
                {ENTITY_OPTIONS.map((entity) => (
                  <SelectItem key={entity} value={entity}>
                    {entity.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.mine} onValueChange={(value) => setFilter("mine", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by user">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Everyone</SelectItem>
                <SelectItem value="me">Only me</SelectItem>
              </SelectContent>
            </Select>
            <DateRangeFilter value={dateRange.value} onChange={dateRange.onChange} />
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <ActivityLogTable data={data?.data ?? []} isLoading={isLoading} />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="events"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export { optionsFromLabels };
