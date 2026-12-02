"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bike, Eye, MapPin, Truck } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DELIVERY_STATUS_LABELS, type DeliveryStatus } from "@/lib/constants";
import type { Delivery } from "@/features/deliveries/types/delivery.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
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
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/deliveries/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
        </button>
      ),
    },
    {
      key: "customer.name",
      header: "Customer",
      sortable: true,
      cell: (row) => (
        <span className="flex items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="bg-primary/10 text-primary text-[10px]">{initials(row.customer.name) || <Truck className="size-3" />}</AvatarFallback>
          </Avatar>
          <span className="block min-w-0">
            <span className="block truncate font-medium">{row.customer.name}</span>
            {row.customer.phone && <span className="text-muted-foreground block truncate text-[11px]">{row.customer.phone}</span>}
          </span>
        </span>
      ),
    },
    {
      key: "items",
      header: "Items",
      hideBelow: "md",
      cell: (row) => (
        <span className="block max-w-xs">
          <span className="block truncate text-sm">{row.items.map((item) => item.productName).join(", ")}</span>
          <span className="text-muted-foreground text-[11px]">
            {row.totalItems} unit{row.totalItems === 1 ? "" : "s"} · {row.items.length} line{row.items.length === 1 ? "" : "s"}
          </span>
        </span>
      ),
    },
    {
      key: "deliveryStaff.name",
      header: "Rider",
      hideBelow: "lg",
      sortable: true,
      cell: (row) =>
        row.deliveryStaff ? (
          <span className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
            <Bike className="size-3.5" />
            {row.deliveryStaff.name}
          </span>
        ) : (
          <span className="text-muted-foreground">Unassigned</span>
        ),
    },
    {
      key: "customerAddress",
      header: "Address",
      hideBelow: "xl",
      cell: (row) => (
        <span className="text-muted-foreground inline-flex items-center gap-1 text-sm">
          <MapPin className="size-3" />
          <span className="block max-w-[180px] truncate">{row.customerAddress ?? "—"}</span>
        </span>
      ),
    },
    {
      key: "scheduledAt",
      header: "Scheduled",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDateTime(row.scheduledAt)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={DELIVERY_STATUS_LABELS[row.status as DeliveryStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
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
