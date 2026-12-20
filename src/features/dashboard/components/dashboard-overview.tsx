
"use client";

import { RefreshCw } from "lucide-react";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { RecentActivities } from "@/features/dashboard/components/recent-activities";
import { RecentStockInWidget, RecentStockOutWidget } from "@/features/dashboard/components/recent-movements";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard";
import { SummaryCards } from "@/features/dashboard/components/summary-cards";
import {
  LowStockWidget,
  OutOfStockWidget,
} from "@/features/dashboard/components/low-stock-widget";

export function DashboardOverview() {
  const {
    data: summary,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useDashboardSummary();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="A live overview of your products and inventory."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={
                isFetching ? "size-4 animate-spin" : "size-4"
              }
            />
            Refresh
          </Button>
        }
      />

      {error && !summary ? (
        <ErrorState
          error={error}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <SummaryCards
            summary={summary}
            loading={isLoading}
          />

          {/* Inventory Widgets */}
          {/* <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <PermissionGuard permission={PERMISSIONS.INVENTORY_VIEW}>
              <LowStockWidget limit={5} />
              <OutOfStockWidget limit={5} />
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.STOCK_IN_VIEW}>
              <RecentStockInWidget />
            </PermissionGuard>
          </div> */}

          {/* Recent Activity */}
          <PermissionGuard permission={PERMISSIONS.ACTIVITY_LOG_VIEW}>
            <RecentActivities />
          </PermissionGuard>

          {/* Stock Out Activity */}
          <PermissionGuard permission={PERMISSIONS.STOCK_OUT_VIEW}>
            <RecentStockOutWidget />
          </PermissionGuard>
        </>
      )}
    </div>
  );
}
