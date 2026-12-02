"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowUpFromLine, CalendarClock, Package, SlidersHorizontal, Truck } from "lucide-react";

import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatNumber, formatQuantity } from "@/lib/formatters";
import type { InventoryDetail } from "@/features/inventory/types/inventory.types";
import { InventoryHistory } from "@/features/inventory/components/inventory-history";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { StockStatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface InventoryDetailsProps {
  detail: InventoryDetail;
}

/** Single-product inventory view: KPIs, stock position and movement history. */
export function InventoryDetails({ detail }: InventoryDetailsProps) {
  const { item, stats, recentMovements } = detail;
  const shortfall = Math.max(0, item.minStockLevel - item.quantity);
  const suggestedOrder = shortfall > 0 ? Math.max(item.reorderQuantity ?? 0, shortfall) : item.reorderQuantity ?? 0;

  return (
    <div className="space-y-6">
      <StatCardGrid className="lg:grid-cols-4">
        <StatCard
          title="On hand"
          value={formatQuantity(item.quantity, item.unit)}
          icon={Package}
          tone={item.status === "out_of_stock" ? "destructive" : item.status === "low_stock" ? "warning" : "success"}
          hint={shortfall > 0 ? `${shortfall} below minimum` : `Minimum ${item.minStockLevel} ${item.unit}`}
        />
        <StatCard title="Received (30d)" value={formatNumber(stats.totalIn30d)} icon={ArrowDownToLine} tone="info" />
        <StatCard title="Issued (30d)" value={formatNumber(stats.totalOut30d)} icon={ArrowUpFromLine} tone="warning" hint={`${stats.adjustments30d} adjustment${stats.adjustments30d === 1 ? "" : "s"}`} />
      </StatCardGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Stock position" description="Current levels against configured thresholds">
            <DetailList
              columns={3}
              items={[
                { label: "Status", value: <StockStatusBadge quantity={item.quantity} minStockLevel={item.minStockLevel} /> },
                { label: "On hand", value: <span className="tabular-nums">{formatQuantity(item.quantity, item.unit)}</span> },
                { label: "Minimum level", value: <span className="tabular-nums">{formatNumber(item.minStockLevel)}</span> },
                { label: "Shortfall", value: <span className={shortfall > 0 ? "font-semibold text-destructive tabular-nums" : "tabular-nums"}>{shortfall > 0 ? `−${formatNumber(shortfall)}` : "None"}</span> },
                { label: "Reorder quantity", value: item.reorderQuantity ? <span className="tabular-nums">{formatNumber(item.reorderQuantity)}</span> : "—" },
                { label: "Suggested order", value: suggestedOrder > 0 ? <span className="font-medium tabular-nums">{formatNumber(suggestedOrder)} {item.unit}</span> : "—" },
              ]}
            />
          </DetailSection>

          <DetailSection title="Product" description="Catalogue reference">
            <DetailList
              columns={2}
              items={[
                { label: "Name", value: <Link href={`/products/${item.productId}`} className="hover:text-primary">{item.name}</Link>, span: 2 },
                { label: "Category", value: item.category ?? "—" },
                { label: "Unit", value: item.unit },
                { label: "Last movement", value: item.lastMovementAt ? formatDateTime(item.lastMovementAt) : "No movements yet" },
              ]}
            />
          </DetailSection>
        </div>

        <div className="space-y-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="text-muted-foreground size-4" />
                Quick actions
              </CardTitle>
              <CardDescription>Record stock activity for {item.name}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button asChild variant="secondary" size="sm" className="justify-start">
                <Link href={`/stock-in/new?productId=${item.productId}`}>
                  <ArrowDownToLine className="size-4" />
                  Receive stock
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm" className="justify-start">
                <Link href={`/stock-out/new?productId=${item.productId}`}>
                  <ArrowUpFromLine className="size-4" />
                  Issue stock
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm" className="justify-start">
                <Link href={`/deliveries?search=${encodeURIComponent(item.name)}`}>
                  <Truck className="size-4" />
                  Deliveries
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="justify-start">
                <Link href={`/products/${item.productId}/history`}>
                  <CalendarClock className="size-4" />
                  Full history
                </Link>
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock movements</CardTitle>
          <CardDescription>
            {recentMovements.length > 0
              ? `Last recorded ${formatDate(recentMovements[0].createdAt)}`
              : "No movements recorded yet"}
          </CardDescription>
          <CardAction>
            <Button asChild variant="outline" size="sm">
              <Link href="/inventory/history">All movements</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <InventoryHistory productId={item.productId} compact limit={10} />
        </CardContent>
      </Card>
    </div>
  );
}

