"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowDownRight, ArrowUpRight, Eye, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { ADJUSTMENT_REASON_LABELS, ADJUSTMENT_STATUS_LABELS, ADJUSTMENT_TYPE_LABELS, type AdjustmentReason, type AdjustmentStatus, type AdjustmentType } from "@/lib/constants";
import type { Adjustment } from "@/features/adjustments/types/adjustment.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface AdjustmentTableProps {
  data: Adjustment[];
  isLoading?: boolean;
}

export function AdjustmentTypeBadge({ type }: { type: AdjustmentType }) {
  const variant = type === "increase" ? "success" : type === "decrease" ? "destructive" : "info";
  const Icon = type === "increase" ? ArrowUpRight : type === "decrease" ? ArrowDownRight : SlidersHorizontal;
  return (
    <Badge variant={variant}>
      <Icon className="size-3" />
      {ADJUSTMENT_TYPE_LABELS[type] ?? type}
    </Badge>
  );
}

export function AdjustmentTable({ data, isLoading }: AdjustmentTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Adjustment>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/adjustments/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
        </button>
      ),
    },
    { key: "type", header: "Type", cell: (row) => <AdjustmentTypeBadge type={row.type} /> },
    {
      key: "product.name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="block truncate font-medium">{row.items.map(i => i.product.name).join(", ")}</span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Change",
      align: "right",
      sortable: true,
      cell: (row) => {
        const sign = row.type === "increase" ? "+" : row.type === "decrease" ? "−" : "→";
        return (
          <span className={cn("font-semibold tabular-nums", row.type === "increase" && "text-success", row.type === "decrease" && "text-destructive")}>
            {sign}
            {row.items.map(i => formatQuantity(i.quantity, i.product.unit)).join(", ")}
          </span>
        );
      },
    },
    {
      key: "reason",
      header: "Reason",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{ADJUSTMENT_REASON_LABELS[row.reason as AdjustmentReason] ?? row.reason}</span>,
    },
    {
      key: "requestedBy.name",
      header: "Requested by",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{row.requestedBy?.name ?? "—"}</span>,
    },
    {
      key: "createdAt",
      header: "Created",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={ADJUSTMENT_STATUS_LABELS[row.status as AdjustmentStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => <InlineActions actions={[{ label: "View", icon: Eye, href: `/adjustments/${row.id}` }] as RowAction[]} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<SlidersHorizontal className="size-6" />}
      emptyTitle="No adjustments"
      emptyDescription="Request a stock correction when the physical count differs from the system."
      onRowClick={(row) => router.push(`/adjustments/${row.id}`)}
    />
  );
}
