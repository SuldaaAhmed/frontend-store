"use client";

import { useRouter } from "next/navigation";
import { Bike, CheckCircle2, Clock, Pencil, Phone, Trash2, Truck } from "lucide-react";

import { formatQuantity } from "@/lib/formatters";
import { VEHICLE_TYPE_LABELS } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export interface DeliveryStaffTableProps {
  data: DeliveryStaff[];
  isLoading?: boolean;
  onEdit?: (staff: DeliveryStaff) => void;
  onDelete?: (staff: DeliveryStaff) => void;
}

export function DeliveryStaffTable({ data, isLoading, onEdit, onDelete }: DeliveryStaffTableProps) {
  const router = useRouter();

  const columns: ColumnDef<DeliveryStaff>[] = [
    {
      key: "name",
      header: "Staff member",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/deliveries/delivery-staff?staffId=${row.id}`)} className="hover:text-primary flex items-center gap-3 text-left">
          <Avatar className="size-8">
            <AvatarFallback className="bg-info/10 text-info text-xs">{initials(row.name) || <Truck className="size-3.5" />}</AvatarFallback>
          </Avatar>
          <span className="block min-w-0">
            <span className="block truncate font-medium">{row.name}</span>
            <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
              <Phone className="size-3" />
              {row.phone}
            </span>
          </span>
        </button>
      ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      hideBelow: "md",
      cell: (row) =>
        row.vehicleType ? (
          <span className="inline-flex items-center gap-1.5 text-sm">
            <Bike className="text-muted-foreground size-3.5" />
            {VEHICLE_TYPE_LABELS[row.vehicleType] ?? row.vehicleType}
            {row.vehiclePlate && <span className="text-muted-foreground font-mono text-xs">· {row.vehiclePlate}</span>}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "activeDeliveries",
      header: "Active",
      align: "right",
      sortable: true,
      cell: (row) => (
        <span className={row.activeDeliveries > 0 ? "font-medium text-warning tabular-nums" : "text-muted-foreground tabular-nums"}>{row.activeDeliveries}</span>
      ),
    },
    {
      key: "totalDelivered",
      header: "Delivered",
      align: "right",
      sortable: true,
      cell: (row) => (
        <span className="inline-flex items-center gap-1 text-success tabular-nums">
          <CheckCircle2 className="size-3.5" />
          {row.totalDelivered}
        </span>
      ),
    },
    {
      key: "email",
      header: "Email",
      hideBelow: "lg",
      cell: (row) => <span className="text-muted-foreground">{row.email ?? "—"}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "Deliveries", icon: Clock, href: `/deliveries?deliveryStaffId=${row.id}`, separatorBefore: false },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.DELIVERY_MANAGE, onClick: () => onEdit?.(row) },
            { label: "Remove", icon: Trash2, variant: "destructive", permission: PERMISSIONS.DELIVERY_MANAGE, onClick: () => onDelete?.(row) },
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
      emptyIcon={<Truck className="size-6" />}
      emptyTitle="No delivery staff"
      emptyDescription="Add riders or drivers so you can assign them to deliveries."
    />
  );
}

export { formatQuantity };
