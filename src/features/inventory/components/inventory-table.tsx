"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Boxes, Eye, PackageX } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatQuantity } from "@/lib/formatters";
import type { InventoryItem } from "@/features/inventory/types/inventory.types";
import { StockStatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface InventoryTableProps {
  data: InventoryItem[];
  isLoading?: boolean;
  /** Highlight the shortfall column (used on the low-stock / out-of-stock pages). */
  emphasis?: "all" | "low" | "out";
}

function shortfall(item: InventoryItem) {
  return Math.max(0, item.minStockLevel - item.quantity);
}

function StockBar({ item }: { item: InventoryItem }) {
  const ratio = Math.min(1, item.quantity / Math.max(1, item.minStockLevel));
  const tone = item.status === "out_of_stock" ? "bg-destructive" : item.status === "low_stock" ? "bg-warning" : "bg-success";
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <div className={cn("h-full rounded-full", tone)} style={{ width: `${Math.max(6, ratio * 100)}%` }} />
    </div>
  );
}

export function InventoryTable({ data, isLoading, emphasis = "all" }: InventoryTableProps) {
  const router = useRouter();

  const columns: ColumnDef<InventoryItem>[] = [
    {
      key: "name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <Link href={`/inventory/${row.productId}`} className="hover:text-primary block min-w-0">
          <span className="flex items-center gap-2 truncate font-medium">
            {row.status === "out_of_stock" && <PackageX className="text-destructive size-3.5 shrink-0" />}
            {row.status === "low_stock" && <AlertTriangle className="text-warning size-3.5 shrink-0" />}
            {row.name}
          </span>
        </Link>
      ),
    },
    {
      key: "category",
      header: "Category",
      hideBelow: "lg",
      sortable: false,
      cell: (row) => <span className="text-muted-foreground">{row.category ?? "—"}</span>,
    },
    {
      key: "quantity",
      header: "On hand",
      align: "right",
      sortable: true,
      cell: (row) => (
        <div className="flex flex-col items-end gap-1">
          <span className="tabular-nums font-medium">{formatQuantity(row.quantity, row.unit)}</span>
          <span className="text-muted-foreground text-[11px]">min {row.minStockLevel}</span>
          <StockBar item={row} />
        </div>
      ),
    },
    {
      key: "shortfall",
      header: "Shortfall",
      align: "right",
      hideBelow: emphasis === "all" ? "xl" : undefined,
      accessor: shortfall,
      sortable: emphasis !== "all",
      cell: (row) => {
        const gap = shortfall(row);
        return (
          <span className={cn("tabular-nums", gap > 0 ? "font-semibold text-destructive" : "text-muted-foreground")}>
            {gap > 0 ? `−${gap}` : "—"}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StockStatusBadge quantity={row.quantity} minStockLevel={row.minStockLevel} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/inventory/${row.productId}` },
            { label: "Product", icon: Boxes, href: `/products/${row.productId}`, separatorBefore: true },
          ] as RowAction[]}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.productId}
      isLoading={isLoading}
      emptyIcon={emphasis === "out" ? <PackageX className="size-6" /> : emphasis === "low" ? <AlertTriangle className="size-6" /> : <Boxes className="size-6" />}
      emptyTitle={emphasis === "out" ? "Nothing is out of stock" : emphasis === "low" ? "Nothing is running low" : "No inventory found"}
      emptyDescription={
        emphasis === "out"
          ? "Every product has at least one unit on hand."
          : emphasis === "low"
            ? "All products are above their minimum level."
            : "Try adjusting your filters."
      }
      onRowClick={(row) => router.push(`/inventory/${row.productId}`)}
    />
  );
}

export function InventoryStatusPill({ status }: { status: InventoryItem["status"] }) {
  const variant = status === "out_of_stock" ? "destructive" : status === "low_stock" ? "warning" : "success";
  return <Badge variant={variant}>{status.replace("_", " ")}</Badge>;
}
