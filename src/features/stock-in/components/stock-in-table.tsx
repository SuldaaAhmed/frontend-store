"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { MOVEMENT_STATUS_LABELS, STOCK_IN_TYPE_LABELS, type MovementStatus, type StockInType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface StockInTableProps {
  data: StockInRecord[];
  isLoading?: boolean;
  onEdit?: (record: StockInRecord) => void;
  onDelete?: (record: StockInRecord) => void;
}

export function StockInTypeBadge({ type }: { type: StockInType }) {
  const variant = type === "customer_return" ? "info" : type === "transfer_in" ? "secondary" : type === "opening_balance" ? "outline" : "success";
  return <Badge variant={variant}>{STOCK_IN_TYPE_LABELS[type] ?? type}</Badge>;
}

export function StockInTable({ data, isLoading, onEdit, onDelete }: StockInTableProps) {
  const router = useRouter();

  const columns: ColumnDef<StockInRecord>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/stock-in/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
        </button>
      ),
    },
    { key: "type", header: "Type", cell: (row) => <StockInTypeBadge type={row.type} /> },
    {
      key: "product.name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="block truncate font-medium">{row.product?.name ?? "—"}</span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Quantity",
      align: "right",
      sortable: true,
      cell: (row) => <span className="tabular-nums font-medium text-success">+{formatQuantity(row.quantity, row.unit)}</span>,
    },
    {
      key: "party",
      header: "Supplier / customer",
      hideBelow: "lg",
      sortable: false,
      cell: (row) => (
        <span className="text-muted-foreground block max-w-[200px] truncate">
          {row.supplierName ?? row.customer?.name ?? row.sourceLocation ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={MOVEMENT_STATUS_LABELS[row.status as MovementStatus] ?? row.status} />,
    },
    {
      key: "receivedAt",
      header: "Received",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground block">
          {formatDate(row.receivedAt)}
          {row.receivedBy && <span className="block text-[11px]">by {row.receivedBy}</span>}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/stock-in/${row.id}` },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.STOCK_IN_UPDATE, onClick: () => onEdit?.(row) },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.STOCK_IN_DELETE, onClick: () => onDelete?.(row) },
          ] as RowAction[]}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyTitle="No stock-in records"
      emptyDescription="Goods you receive will be listed here."
      onRowClick={(row) => router.push(`/stock-in/${row.id}`)}
    />
  );
}
