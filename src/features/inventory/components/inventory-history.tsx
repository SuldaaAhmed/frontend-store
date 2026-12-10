"use client";

import * as React from "react";
import { History } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { INVENTORY_MOVEMENT_TYPES, INVENTORY_MOVEMENT_TYPE_LABELS, type InventoryMovementType } from "@/lib/constants";
import { useInventoryHistory } from "@/features/inventory/hooks/use-inventory";
import type { InventoryMovement } from "@/features/inventory/types/inventory.types";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { ErrorState } from "@/components/shared/error-state";

export interface InventoryHistoryProps {
  productId?: string;
  limit?: number;
  /** Hide filter chrome and pagination (embedded in detail views). */
  compact?: boolean;
  className?: string;
}

/** Global (optionally product-scoped) stock movement ledger. */
export function InventoryHistory({ productId, limit = 15, compact = false, className }: InventoryHistoryProps) {
  const [type, setType] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const { data, isLoading, error, refetch } = useInventoryHistory(
    {
      page,
      limit,
      productId,
      type: type !== "all" ? (type as InventoryMovementType) : undefined,
    },
    true,
  );

  const [lastProduct, setLastProduct] = React.useState(productId);
  if (productId !== lastProduct) {
    setLastProduct(productId);
    setPage(1);
  }

  const columns: ColumnDef<InventoryMovement>[] = [
    { key: "createdAt", header: "Date", cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span> },
    {
      key: "type",
      header: "Type",
      cell: (row) => {
        const incoming = row.quantity >= 0;
        return (
          <Badge variant={row.type === "damage" ? "destructive" : incoming ? "success" : "secondary"}>
            {INVENTORY_MOVEMENT_TYPE_LABELS[row.type] ?? row.type}
          </Badge>
        );
      },
    },
    ...(!productId
      ? ([
          {
            key: "productName",
            header: "Product",
            cell: (row: InventoryMovement) => (
              <span className="block min-w-0">
                <span className="block truncate font-medium">{row.productName}</span>
              </span>
            ),
          },
        ] as ColumnDef<InventoryMovement>[])
      : []),
    {
      key: "quantity",
      header: "Change",
      align: "right",
      cell: (row) => (
        <span className={cn("font-semibold tabular-nums", row.quantity > 0 ? "text-success" : row.quantity < 0 ? "text-destructive" : "text-muted-foreground")}>
          {row.quantity > 0 ? "+" : ""}
          {formatNumber(row.quantity)}
        </span>
      ),
    },
    { key: "balanceAfter", header: "Balance", align: "right", cell: (row) => <span className="tabular-nums">{formatNumber(row.balanceAfter)}</span> },
    { key: "reference", header: "Reference", hideBelow: "md", cell: (row) => <span className="text-muted-foreground font-mono text-xs">{row.reference ?? "—"}</span> },
    { key: "userName", header: "By", hideBelow: "lg", cell: (row) => <span className="text-muted-foreground">{row.userName ?? "System"}</span> },
    { key: "note", header: "Note", hideBelow: "xl", cell: (row) => <span className="text-muted-foreground block max-w-[220px] truncate">{row.note ?? "—"}</span> },
  ];

  return (
    <div className={cn("space-y-3", className)}>
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Select value={type} onValueChange={(next) => { setType(next); setPage(1); }}>
            <SelectTrigger size="sm" className="w-44" aria-label="Filter by movement type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All movement types</SelectItem>
              {INVENTORY_MOVEMENT_TYPES.filter((movement) => ["stock_in", "stock_out", "adjustment", "damage"].includes(movement)).map((movement) => (
                <SelectItem key={movement} value={movement}>
                  {INVENTORY_MOVEMENT_TYPE_LABELS[movement]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-muted-foreground text-xs">{data?.meta.total ?? 0} movements</span>
        </div>
      )}

      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} compact />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            rowKey={(row) => row.id}
            isLoading={isLoading}
            dense={compact}
            emptyIcon={<History className="size-5" />}
            emptyTitle="No movements recorded"
            emptyDescription="Stock in, stock out, adjustments, reservations and damages will appear here."
          />
          {!compact && (
            <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} total={data?.meta.total ?? 0} limit={limit} onPageChange={setPage} itemName="movements" />
          )}
        </>
      )}
    </div>
  );
}
