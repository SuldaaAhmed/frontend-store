"use client";

import { AlertTriangle, Boxes, CheckCircle2, PackageX } from "lucide-react";

import { formatNumber } from "@/lib/formatters";
import { useInventorySummary } from "@/features/inventory/hooks/use-inventory";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface InventorySummaryCardsProps {
  className?: string;
  /** Pass a pre-fetched summary (e.g. from a parent) to skip the query. */
  summary?: {
    totalProducts: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    totalUnits: number;
  };
}

/** KPI cards shown above the inventory list. */
export function InventorySummaryCards({ className, summary }: InventorySummaryCardsProps) {
  const { data, isLoading } = useInventorySummary(!summary);
  const s = summary ?? data;

  return (
    <StatCardGrid className={className}>
      <StatCard title="Total products" value={s ? formatNumber(s.totalProducts) : "—"} icon={Boxes} tone="primary" loading={isLoading} to="/products" />
      <StatCard
        title="In stock"
        value={s ? formatNumber(s.inStock) : "—"}
        icon={CheckCircle2}
        tone="success"
        loading={isLoading}
        hint={s ? `${s.totalProducts ? Math.round((s.inStock / s.totalProducts) * 100) : 0}% of catalogue` : undefined}
      />
      <StatCard title="Low stock" value={s ? formatNumber(s.lowStock) : "—"} icon={AlertTriangle} tone="warning" loading={isLoading} to="/inventory/low-stock" />
      <StatCard title="Out of stock" value={s ? formatNumber(s.outOfStock) : "—"} icon={PackageX} tone="destructive" loading={isLoading} to="/inventory/out-of-stock" />
      <StatCard title="Total units" value={s ? formatNumber(s.totalUnits) : "—"} icon={Boxes} tone="info" loading={isLoading} />
    </StatCardGrid>
  );
}
