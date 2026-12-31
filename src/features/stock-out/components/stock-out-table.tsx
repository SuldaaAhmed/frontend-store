"use client";

import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";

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
  readOnly?: boolean;
  onEdit?: (record: StockOutRecord) => void;
  onDelete?: (record: StockOutRecord) => void;
}

export function StockOutTypeBadge({ type }: { type: StockOutType }) {
  const variant =
    type === "cash_sale" ? "success" : type === "credit_sale" ? "default" : type === "sample" ? "info" : type === "delivery" ? "secondary" : "outline";
  return <Badge variant={variant}>{STOCK_OUT_TYPE_LABELS[type] ?? type}</Badge>;
}

function productLabel(row: StockOutRecord) {
  const items = row.items ?? [];
  if (items.length > 1) return items.length + " Products";
  return items[0]?.product?.name || row.product?.name || "—";
}

export function StockOutTable({ data, isLoading, onEdit, onDelete, readOnly = false }: StockOutTableProps) {
  const router = useRouter();

  const columns: ColumnDef<StockOutRecord>[] = [
    { key: "issuedAt", header: "Date", sortable: true, cell: row => formatDate(row.issuedAt, "d MMM yyyy") },
    {
      key: "party",
      header: "Customer",
      className: "font-medium",
      cell: row => row.customer?.name || row.customerName || row.destination || "—",
    },
    {
      key: "items",
      header: "Product",
      sortable: true,
      accessor: productLabel,
      cell: row => <span title={row.items?.map(i => i.product?.name || i.productId).join(", ")}>{productLabel(row)}</span>,
    },
    {
      key: "quantity",
      header: "Qty",
      align: "right",
      sortable: true,
      cell: row => <span className="tabular-nums">{formatQuantity(row.quantity)}{!!row.items?.some(i => i.bonusQuantity) && <span className="block text-xs text-muted-foreground">Includes bonus</span>}</span>,
    },
    {
      key: "type",
      header: "Type",
      cell: row => row.type === "credit_sale" ? "Credit" : row.type === "cash_sale" ? "Cash" : STOCK_OUT_TYPE_LABELS[row.type],
    },
    {
      key: "status",
      header: "Status",
      cell: row => <StatusBadge status={row.status} label={stockOutStatusLabels[row.status as StockOutStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/stock-out/${row.id}` },
            ...(!readOnly ? [{ label: "Edit", icon: Pencil, permission: PERMISSIONS.STOCK_OUT_UPDATE, onClick: () => onEdit ? onEdit(row) : router.push("/stock-out/" + row.id + "/edit") },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.STOCK_OUT_DELETE, onClick: () => onDelete?.(row) }] : []),
          ] as RowAction[]}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={readOnly ? columns.filter(column => column.key !== "type") : columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyTitle="No stock-out records"
      emptyDescription="Goods you issue will be listed here."
      onRowClick={(row) => router.push(`/stock-out/${row.id}`)}
    />
  );
}
