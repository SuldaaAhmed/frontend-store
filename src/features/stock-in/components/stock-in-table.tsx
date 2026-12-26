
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

const columns: ColumnDef<StockInRecord>[] = [
  {
    key: "referenceNumber",
    header: "Reference",
    sortable: true,
    cell: row => (
      <div>
        {row.referenceNumber}
        {row.vehicleRegistration && <span className="text-muted-foreground block text-xs">Truck: {row.vehicleRegistration}</span>}
        {row.invoiceNumber && <span className="text-muted-foreground block max-w-40 truncate text-xs" title={row.invoiceNumber}>Invoice: {row.invoiceNumber}</span>}
      </div>
    ),
  },
  {
    key: "type",
    header: "Type",
    cell: (row) => <StockInTypeBadge type={row.type} />,
  },
  {
    key: "items",
    header: "Products",
    cell: (row) =>
      row.items.map((item) => (
        <div key={item.id}>
          {item.product.name}{" "}
          <span className="text-muted-foreground">
            · {formatQuantity(item.receivedQuantity, item.product.unit)}
          </span>
        </div>
      )),
  },
  {
    key: "status",
    header: "Status",
    cell: () => (
      <StatusBadge status="completed" label="Completed" />
    ),
  },
  {
    key: "party",
    header: "Supplier / Source",
    hideBelow: "lg",
    cell: (row) =>
      row.supplierName ??
      row.customer?.fullName ??
      row.sourceStoreName ??
      "—",
  },
  {
    key: "date",
    header: "Received",
    hideBelow: "lg",
    sortable: true,
    cell: (row) => (
      <div className="text-muted-foreground">
        {formatDate(row.date)}
        {row.receivedBy && (
          <div className="text-xs">
            by {row.receivedBy.name}
          </div>
        )}
      </div>
    ),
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
