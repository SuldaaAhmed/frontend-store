"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard";
import { SummaryCards } from "@/features/dashboard/components/summary-cards";
import { RecentStockInWidget, RecentStockOutWidget } from "@/features/dashboard/components/recent-movements";
import { InventorySummary } from "@/features/dashboard/components/inventory-summary";
import { LowStockWidget, OutOfStockWidget } from "@/features/dashboard/components/low-stock-widget";
import { RecentActivities } from "@/features/dashboard/components/recent-activities";

/** Full dashboard page composition. */
export function DashboardOverview() {
  const { data: summary, isLoading, error, refetch, isFetching } = useDashboardSummary();
  const [days, setDays] = React.useState(14);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="A live snapshot of your inventory and stock movements."
        actions={
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
            Refresh
          </Button>
        }
      />

      {error && !summary ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <SummaryCards summary={summary} loading={isLoading} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <InventorySummary days={days} onDaysChange={setDays} className="xl:col-span-2" />
            <RecentActivities limit={8} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RecentStockInWidget limit={5} />
            <RecentStockOutWidget limit={5} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <LowStockWidget />
            <OutOfStockWidget />
          </div>
        </>
      )}
    </div>
  );
}
