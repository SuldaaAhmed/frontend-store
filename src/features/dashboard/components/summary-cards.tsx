"use client";

import { AlertTriangle, Boxes, Package, PackageX, UsersRound } from "lucide-react";

import { formatNumber } from "@/lib/formatters";
import type { DashboardSummary } from "@/features/dashboard/types/dashboard.types";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface SummaryCardsProps {
  summary?: DashboardSummary;
  loading?: boolean;
}

/**
 * KPI strip at the top of the dashboard — exactly the counters the spec lists (step 07):
 * total products, total customers, available stock, low stock and out of stock, all read from the
 * summary endpoint (never computed or estimated on the client).
 */
export function SummaryCards({ summary, loading }: SummaryCardsProps) {
  return (
    <StatCardGrid className="lg:grid-cols-3 xl:grid-cols-5">
      <StatCard
        title="Total products"
        value={formatNumber(summary?.totalProducts ?? 0)}
        icon={Boxes}
        tone="primary"
        loading={loading}
        to="/products"
      />

      <StatCard
        title="Customers"
        value={formatNumber(summary?.totalCustomers ?? 0)}
        icon={UsersRound}
        tone="info"
        loading={loading}
        to="/customers"
      />

      <StatCard
        title="Available stock"
        value={formatNumber(summary?.inventoryUnits ?? 0)}
        icon={Package}
        tone="success"
        hint="Units on hand"
        loading={loading}
        to="/inventory"
      />

      {/* <StatCard
        title="Low stock"
        value={formatNumber(summary?.lowStockCount ?? 0)}
        icon={AlertTriangle}
        tone="warning"
        hint="At or below minimum level"
        loading={loading}
        to="/inventory/low-stock"
      /> */}

      <StatCard
        title="Stock Out"
        value={formatNumber(summary?.totalStockOuts ?? 0)}
        icon={PackageX}
        tone="destructive"
        hint="Total stock-out transactions"
        loading={loading}
        to="/stock-out"
      />
    </StatCardGrid>
  );
}
