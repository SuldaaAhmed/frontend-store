"use client";

import * as React from "react";
import { History } from "lucide-react";

import { cn } from "@/lib/utils";
import { INVENTORY_MOVEMENT_TYPE_LABELS, type InventoryMovementType } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { useProductHistory } from "@/features/products/hooks/use-products";
import type { ProductHistoryEntry } from "@/features/products/types/product.types";
import { Pagination } from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { ErrorState } from "@/components/shared/error-state";

export interface ProductHistoryProps {
  productId: string;
  /** Compact mode hides pagination chrome (used inside detail cards). */
  compact?: boolean;
  limit?: number;
  className?: string;
}

/** Paginated stock movement history for one product. */
export function ProductHistory({ productId, compact = false, limit = 10, className }: ProductHistoryProps) {
  const [page, setPage] = React.useState(1);
  const { data, isLoading, error, refetch } = useProductHistory(productId, page, limit);

  const columns: ColumnDef<ProductHistoryEntry>[] = [
    { key: "createdAt", header: "Date", cell: (row) => <span className="whitespace-nowrap">{compact ? formatDate(row.createdAt) : formatDateTime(row.createdAt)}</span> },
    {
      key: "type",
      header: "Type",
      cell: (row) => (
        <Badge variant={row.quantity >= 0 ? "success" : row.type === "damage" ? "destructive" : "secondary"}>
          {INVENTORY_MOVEMENT_TYPE_LABELS[row.type as InventoryMovementType] ?? row.type}
        </Badge>
      ),
    },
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
    { key: "note", header: "Note", hideBelow: "xl", cell: (row) => <span className="text-muted-foreground block max-w-[200px] truncate">{row.note ?? "—"}</span> },
  ];

  return (
    <div className={cn("space-y-3", className)}>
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
            emptyTitle="No movements yet"
            emptyDescription="Stock in, stock out and adjustments will appear here."
          />
          {!compact && (
            <Pagination
              page={page}
              totalPages={data?.meta.totalPages ?? 1}
              total={data?.meta.total ?? 0}
              limit={limit}
              onPageChange={setPage}
              itemName="movements"
            />
          )}
        </>
      )}
    </div>
  );
}
