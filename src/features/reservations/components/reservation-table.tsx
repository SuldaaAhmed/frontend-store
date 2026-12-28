"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Eye, Package } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { RESERVATION_STATUS_LABELS, type ReservationStatus } from "@/lib/constants";
import type { Reservation } from "@/features/reservations/types/reservation.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface ReservationTableProps {
  data: Reservation[];
  isLoading?: boolean;
}

/** Days until expiry (negative = expired). */
export function daysUntil(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / 86_400_000);
}

export function ReservationExpiry({ record }: { record: Reservation }) {
  if (!record.expiresAt) return <span>No expiry</span>;
  if (record.status === "fulfilled" || record.status === "cancelled") {
    return <span className="text-muted-foreground">{formatDate(record.expiresAt, "d MMM yyyy")}</span>;
  }
  const days = daysUntil(record.expiresAt);
  if (days < 0) return <Badge variant="destructive">Expired {Math.abs(days)}d ago</Badge>;
  if (days === 0) return <Badge variant="warning">Expires today</Badge>;
  if (days <= 3) return <Badge variant="warning">Expires in {days}d</Badge>;
  return <span className="text-muted-foreground">{formatDate(record.expiresAt, "d MMM yyyy")}</span>;
}

export function ReservationTable({ data, isLoading }: ReservationTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Reservation>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/reservations/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
            {row.shortages?.map(item => (
              <span key={item.productId} className="block whitespace-normal text-destructive">
                {item.name} short by {item.shortage} {item.unit} across holds
              </span>
            ))}
        </button>
      ),
    },
    {
      key: "product.name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="flex items-center gap-1.5 truncate font-medium">
            <Package className="text-muted-foreground size-3.5 shrink-0" />
            {row.product?.name ?? "—"}
          </span>
        </span>
      ),
    },
    {
      key: "customer.name",
      header: "Customer",
      sortable: true,
      cell: (row) => <span className="block truncate">{row.customer?.name ?? "—"}</span>,
    },
    {
      key: "quantity",
      header: "Qty",
      align: "right",
      sortable: true,
      cell: (row) => <span className="font-medium tabular-nums">{row.items.map(i => formatQuantity(i.quantity, i.product.unit)).join(", ")}</span>,
    },
    {
      key: "reservedAt",
      header: "Reserved",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.reservedAt, "d MMM yyyy")}</span>,
    },
    {
      key: "expiresAt",
      header: "Expires",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <ReservationExpiry record={row} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={RESERVATION_STATUS_LABELS[row.status as ReservationStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <InlineActions actions={[{ label: "View", icon: Eye, href: `/reservations/${row.id}` }] as RowAction[]} />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<CalendarClock className="size-6" />}
      emptyTitle="No reservations"
      emptyDescription="Reserve stock for a customer so it is not issued to anyone else."
      onRowClick={(row) => router.push(`/reservations/${row.id}`)}
    />
  );
}

export { cn, formatDateTime, type Reservation };
