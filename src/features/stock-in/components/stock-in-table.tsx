
"use client";

import { useRouter } from "next/navigation";
import { Eye, Pencil } from "lucide-react";
import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { STOCK_IN_TYPE_LABELS } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions } from "@/components/shared/row-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";

const typePresentation = {
  NEW_STOCK: { label: "New Stock", variant: "success" },
  OPENING_BALANCE: {
    label: STOCK_IN_TYPE_LABELS.opening_balance,
    variant: "outline",
  },
  CUSTOMER_RETURN: {
    label: STOCK_IN_TYPE_LABELS.customer_return,
    variant: "info",
  },
  TRANSFER_IN: {
    label: STOCK_IN_TYPE_LABELS.transfer_in,
    variant: "secondary",
  },
} as const;

export function StockInTypeBadge({
  type,
}: {
  type: StockInRecord["type"];
}) {
  const { label, variant } = typePresentation[type];

  return <Badge variant={variant}>{label}</Badge>;
}

function productLabel(row: StockInRecord) {
  const items = row.items ?? [];
  if (items.length > 1) return items.length + " Products";
  return items[0]?.product?.name || "—";
}

function totalQuantity(row: StockInRecord) {
  return row.items.reduce((sum, item) => sum + item.receivedQuantity, 0);
}

const columns: ColumnDef<StockInRecord>[] = [
  { key: "date", header: "Date", sortable: true, cell: row => formatDate(row.date, "d MMM yyyy") },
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
    accessor: totalQuantity,
    cell: row => <span className="tabular-nums">{formatQuantity(totalQuantity(row))}</span>,
  },
  {
    key: "party",
    header: "Supplier",
    cell: row => row.supplierName || row.customer?.fullName || row.sourceStoreName || "—",
  },
  {
    key: "type",
    header: "Type",
    cell: row => row.type === "CUSTOMER_RETURN" ? "Return" : typePresentation[row.type].label,
  },
  {
    key: "status",
    header: "Status",
    cell: () => <StatusBadge status="completed" label="Completed" />,
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    cell: (row) => (
      <InlineActions
        actions={[
          {
            label: "View",
            icon: Eye,
            href: `/stock-in/${row.id}`,
          },
          {
            label: "Edit",
            icon: Pencil,
            href: `/stock-in/${row.id}/edit`,
            permission: PERMISSIONS.STOCK_IN_UPDATE,
          },
        ]}
      />
    ),
  },
];

export function StockInTable({
  data,
  isLoading,
}: {
  data: StockInRecord[];
  isLoading?: boolean;
}) {
  const router = useRouter();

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
