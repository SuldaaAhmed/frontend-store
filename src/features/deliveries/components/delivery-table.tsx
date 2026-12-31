"use client";

import { useRouter } from "next/navigation";
import { Eye, Truck } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DELIVERY_STATUS_LABELS, type DeliveryStatus } from "@/lib/constants";
import type { Delivery } from "@/features/deliveries/types/delivery.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

function singleLine(text: string) {
  return <span className="wrap-anywhere" title={text}>{text}</span>;
}

export interface DeliveryTableProps {
  data: Delivery[];
  isLoading?: boolean;
  /** Highlight deliveries for this staff member (staff detail view). */
  highlightStaffId?: string;
}

export function DeliveryTable({ data, isLoading }: DeliveryTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Delivery>[] = [
    {
      key: "customer.name",
      header: "Customer",
      sortable: true,
      className: "font-medium",
      cell: (row) => singleLine(row.customer.name),
    },
    {
      key: "items",
      header: "Items",
      cell: (row) => singleLine(row.items.length > 1 ? row.items[0].productName + " +" + (row.items.length - 1) : row.items[0]?.productName ?? "—"),
    },
    {
      key: "deliveryStaff.name",
      header: "Rider",
      sortable: true,
      className: "text-muted-foreground",
      cell: (row) => singleLine(row.deliveryStaff?.name ?? "Unassigned"),
    },
    {
      key: "scheduledAt",
      header: "Scheduled",
      headerClassName: "w-32 xl:w-40",
      className: "text-muted-foreground",
      sortable: true,
      cell: (row) => singleLine(formatDateTime(row.scheduledAt, "d MMM yyyy, h:mm a")),
    },
    {
      key: "status",
      header: "Status",
      headerClassName: "w-28",
      cell: (row) => <StatusBadge status={row.status} label={DELIVERY_STATUS_LABELS[row.status as DeliveryStatus] ?? row.status} />,
    },
    {
      key: "pod",
      header: "POD",
      cell: row => <StatusBadge status={row.podSubmitted ? "submitted" : row.invoiceReady ? "ready_for_signature" : row.invoiceOfficerName ? "waiting_for_delivery" : "not_assigned"} label={row.podSubmitted ? "Submitted" : row.invoiceReady ? "Ready" : row.invoiceOfficerName ? "Waiting" : "Not assigned"} />,
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "w-20",
      align: "center",
      cell: (row) => (
        <InlineActions actions={[{ label: "View", icon: Eye, href: `/deliveries/${row.id}` }] as RowAction[]} />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<Truck className="size-6" />}
      emptyTitle="No deliveries"
      emptyDescription="Deliveries are created automatically when stock is issued with the “Delivery” type."
      onRowClick={(row) => router.push(`/deliveries/${row.id}`)}
    />
  );
}

/** Compact delivery list for a rider's profile. */
export function StaffDeliveryList({ deliveries, staffId }: { deliveries: Delivery[]; staffId: string }) {
  const router = useRouter();
  const mine = deliveries.filter((delivery) => delivery.deliveryStaffId === staffId);

  if (mine.length === 0) {
    return <p className="text-muted-foreground py-6 text-center text-sm">No deliveries assigned yet.</p>;
  }

  return (
    <ul className="divide-y">
      {mine.map((delivery) => (
        <li key={delivery.id}>
          <button type="button" onClick={() => router.push(`/deliveries/${delivery.id}`)} className="hover:bg-accent/50 flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">
                {delivery.customer.name} <span className="text-muted-foreground font-mono text-xs">· {delivery.reference}</span>
              </span>
              <span className="text-muted-foreground block truncate text-xs">
                {delivery.items.map((item) => `${item.productName} ×${formatQuantity(item.quantity, item.unit)}`).join(", ")}
              </span>
            </span>
            <Badge variant={delivery.status === "delivered" ? "success" : delivery.status === "failed" ? "destructive" : delivery.status === "cancelled" ? "outline" : "secondary"}>
              {DELIVERY_STATUS_LABELS[delivery.status as DeliveryStatus] ?? delivery.status}
            </Badge>
          </button>
        </li>
      ))}
    </ul>
  );
}
