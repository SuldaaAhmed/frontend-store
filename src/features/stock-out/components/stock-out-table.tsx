"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2, Truck } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { STOCK_OUT_TYPE_LABELS, type StockOutType } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { stockOutStatusLabels, type StockOutStatus, type StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface StockOutTableProps {
  data: StockOutRecord[];
  isLoading?: boolean;
  onEdit?: (record: StockOutRecord) => void;
  onDelete?: (record: StockOutRecord) => void;
}

export function StockOutTypeBadge({ type }: { type: StockOutType }) {
  const variant =
    type === "cash_sale" ? "success" : type === "credit_sale" ? "default" : type === "sample" ? "info" : type === "delivery" ? "secondary" : "outline";
  return <Badge variant={variant}>{STOCK_OUT_TYPE_LABELS[type] ?? type}</Badge>;
}

export function StockOutTable({ data, isLoading, onEdit, onDelete }: StockOutTableProps) {
  const router = useRouter();

  const columns: ColumnDef<StockOutRecord>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/stock-out/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
          {row.invoiceNumber && <span className="text-muted-foreground block max-w-40 truncate text-left" title={row.invoiceNumber}>Invoice: {row.invoiceNumber}</span>}
        </button>
      ),
    },
    { key: "type", header: "Type", cell: (row) => <StockOutTypeBadge type={row.type} /> },
    {
      key: "product.name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="block truncate font-medium">{row.items?.map((item) => item.product?.name).join(", ") || row.product?.name || "—"}</span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Quantity",
      align: "right",
      sortable: true,
      cell: (row) => <span className="font-medium text-destructive tabular-nums">−{formatQuantity(row.quantity, row.unit)}</span>,
    },
    {
      key: "party",
      header: "Issued to",
      hideBelow: "md",
      sortable: false,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="block truncate">{row.customer?.name ?? row.customerName ?? (row.type === "transfer_out" ? row.destination : "—")}</span>
          {["credit_sale", "cash_sale", "delivery"].includes(row.type) && (
            <span className="text-muted-foreground block truncate text-xs">Sales: {row.sales?.name ?? "Not assigned"}</span>
          )}
          {row.deliveryStaff?.name && (
            <span className="text-muted-foreground inline-flex items-center gap-1 text-[11px]">
              <Truck className="size-3" />
              {row.deliveryStaff.name}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={stockOutStatusLabels[row.status as StockOutStatus] ?? row.status} />,
    },
    {
      key: "issuedAt",
      header: "Issued",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground block">
          {formatDate(row.issuedAt)}
          {row.createdBy && <span className="block text-[11px]">by {row.createdBy}</span>}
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
            { label: "View", icon: Eye, href: `/stock-out/${row.id}` },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.STOCK_OUT_UPDATE, onClick: () => onEdit?.(row) },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.STOCK_OUT_DELETE, onClick: () => onDelete?.(row) },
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
      emptyTitle="No stock-out records"
      emptyDescription="Goods you issue will be listed here."
      onRowClick={(row) => router.push(`/stock-out/${row.id}`)}
    />
  );
}
