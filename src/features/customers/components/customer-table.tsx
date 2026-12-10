"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Eye, Pencil, Trash2, User, Users } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatCurrency } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Customer } from "@/features/customers/types/customer.types";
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

export function CustomerAvatar({ customer, className }: { customer: Pick<Customer, "name" | "type">; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback className={customer.type === "business" ? "bg-info/10 text-info" : "bg-primary/10 text-primary"}>
        {customer.type === "business" ? <Building2 className="size-3.5" /> : initials(customer.name) || <User className="size-3.5" />}
      </AvatarFallback>
    </Avatar>
  );
}

export interface CustomerTableProps {
  data: Customer[];
  isLoading?: boolean;
  onEdit?: (customer: Customer) => void;
  onDelete?: (customer: Customer) => void;
}

export function CustomerTable({ data, isLoading, onEdit, onDelete }: CustomerTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Customer>[] = [
    {
      key: "name",
      header: "Customer",
      sortable: true,
      cell: (row) => (
        <Link href={`/customers/${row.id}`} className="hover:text-primary flex items-center gap-3">
          <CustomerAvatar customer={row} className="size-8" />
          <span className="block min-w-0">
            <span className="block truncate font-medium">{row.name}</span>
            <span className="text-muted-foreground block truncate text-xs">{row.email ?? row.phone ?? "—"}</span>
          </span>
        </Link>
      ),
    },
    {
      key: "type",
      header: "Type",
      hideBelow: "md",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
          {row.type === "business" ? <Building2 className="size-3.5" /> : <User className="size-3.5" />}
          {row.type === "business" ? "Business" : "Individual"}
        </span>
      ),
    },
    {
      key: "city",
      header: "Location",
      hideBelow: "lg",
      sortable: false,
      cell: (row) => (
        <span className="text-muted-foreground">
          {row.city || "—"}
        </span>
      ),
    },
    {
      key: "totalOrders",
      header: "Stock-outs",
      align: "right",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <span className="tabular-nums">{row.totalOrders}</span>,
    },
    {
      key: "outstandingBalance",
      header: "Outstanding",
      align: "right",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground tabular-nums">
          {row.outstandingBalance === null
            ? "—"
            : formatCurrency(row.outstandingBalance)}
        </span>
      ),
    },
    {
      key: "lastOrderAt",
      header: "Last order",
      hideBelow: "xl",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground">
          {row.lastOrderAt ? formatDate(row.lastOrderAt) : "—"}
        </span>
      ),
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
            { label: "View", icon: Eye, href: `/customers/${row.id}` },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.CUSTOMER_UPDATE, onClick: () => onEdit?.(row) },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.CUSTOMER_DELETE, onClick: () => onDelete?.(row) },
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
      emptyIcon={<Users className="size-6" />}
      emptyTitle="No customers found"
      emptyDescription="Try adjusting your filters or add a new customer."
      onRowClick={(row) => router.push(`/customers/${row.id}`)}
    />
  );
}
