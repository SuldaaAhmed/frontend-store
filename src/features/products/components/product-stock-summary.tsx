"use client";

import { Boxes, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

import { formatQuantity } from "@/lib/formatters";
import type { ProductStockSummary as ProductStockSummaryType } from "@/features/products/types/product.types";
import { useProductStockSummary } from "@/features/products/hooks/use-products";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface ProductStockSummaryProps {
  productId: string;
  initial?: ProductStockSummaryType | null;
  className?: string;
}

/** KPI cards for a single product's stock position. */
export function ProductStockSummary({ productId, initial, className }: ProductStockSummaryProps) {
  const { data, isLoading } = useProductStockSummary(productId);
  const summary = data ?? initial ?? undefined;

  return (
    <StatCardGrid className={className}>
      <StatCard
        title="Current stock"
        value={summary ? formatQuantity(summary.quantity, summary.unit) : "—"}
        icon={Boxes}
        tone={summary?.status === "out_of_stock" ? "destructive" : summary?.status === "low_stock" ? "warning" : "primary"}
        hint={summary ? `Minimum ${summary.minStockLevel} ${summary.unit}` : undefined}
        loading={isLoading}
      />
      <StatCard title="Total received" value={summary ? formatNumberSafe(summary.totalIn) : "—"} icon={ArrowDownToLine} tone="success" loading={isLoading} />
      <StatCard title="Total issued" value={summary ? formatNumberSafe(summary.totalOut) : "—"} icon={ArrowUpFromLine} tone="info" loading={isLoading} />
    </StatCardGrid>
  );
}

function formatNumberSafe(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}
