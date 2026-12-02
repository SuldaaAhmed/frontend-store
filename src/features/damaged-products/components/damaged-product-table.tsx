"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, PackageX } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DAMAGED_CAUSE_LABELS, DAMAGED_STATUS_LABELS, type DamagedCause, type DamagedStatus } from "@/lib/constants";
import type { DamagedProduct } from "@/features/damaged-products/types/damaged-product.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";

export interface DamagedProductTableProps {
  data: DamagedProduct[];
  isLoading?: boolean;
}

export function DamagedProductTable({ data, isLoading }: DamagedProductTableProps) {
  const router = useRouter();

  const columns: ColumnDef<DamagedProduct>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/damaged-products/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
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
            <PackageX className="text-destructive size-3.5 shrink-0" />
            {row.product?.name ?? "—"}
          </span>
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Damaged",
      align: "right",
      sortable: true,
      cell: (row) => <span className="font-semibold text-destructive tabular-nums">{formatQuantity(row.quantity, row.unit)}</span>,
    },
    {
      key: "cause",
      header: "Cause",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{DAMAGED_CAUSE_LABELS[row.cause as DamagedCause] ?? row.cause}</span>,
    },
    {
      key: "location",
      header: "Location",
      hideBelow: "lg",
      cell: (row) => <span className="text-muted-foreground">{row.location ?? "—"}</span>,
    },
    {
      key: "reportedBy.name",
      header: "Reported by",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => (
        <span className="text-muted-foreground block">
          {row.reportedBy?.name ?? "—"}
          <span className="block text-[11px]">{formatDate(row.createdAt)}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={DAMAGED_STATUS_LABELS[row.status as DamagedStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => <InlineActions actions={[{ label: "View", icon: Eye, href: `/damaged-products/${row.id}` }] as RowAction[]} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<PackageX className="size-6" />}
      emptyTitle="No damaged goods recorded"
      emptyDescription="Report broken, expired or spoiled stock so it can be written off."
      onRowClick={(row) => router.push(`/damaged-products/${row.id}`)}
    />
  );
}
