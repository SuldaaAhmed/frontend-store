"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, History, Package, Pencil, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Product } from "@/features/products/types/product.types";
import { StatusBadge, StockStatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, RowActions, type RowAction } from "@/components/shared/row-actions";

export interface ProductTableProps {
  data: Product[];
  isLoading?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

export function ProductTable({ data, isLoading, onEdit, onDelete }: ProductTableProps) {
  const router = useRouter();

  const getActions = (row: Product): RowAction[] => [
    { label: "View", icon: Eye, href: `/products/${row.id}` },
    { label: "Stock history", icon: History, href: `/products/${row.id}/history` },
    { label: "Edit", icon: Pencil, permission: PERMISSIONS.PRODUCT_UPDATE, onClick: () => onEdit?.(row) },
    { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.PRODUCT_DELETE, onClick: () => onDelete?.(row) },
  ];

  const columns: ColumnDef<Product>[] = [
    {
      key: "name",
      header: "Product",
      sortable: true,
      cell: (row) => (
        <Link
          href={`/products/${row.id}`}
          className="hover:text-primary block min-w-0 max-w-[36vw] sm:max-w-60 lg:max-w-xs"
        >
          <span className="block truncate font-medium">{row.name}</span>
        </Link>
      ),
    },
    {
      key: "category.name",
      header: "Category",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{row.category?.name ?? "—"}</span>,
    },
    {
      key: "unit",
      header: "Unit",
      hideBelow: "md",
      cell: (row) => <span className="text-muted-foreground">{row.unit}</span>,
    },
    {
      key: "quantity",
      header: "On hand",
      align: "right",
      sortable: true,
      cell: (row) => (
        <span className="flex flex-col items-end gap-0.5">
          <span className="tabular-nums">{formatQuantity(row.quantity, row.unit)}</span>
          <StockStatusBadge quantity={row.quantity} minStockLevel={row.minStockLevel} className="text-[10px]" />
        </span>
      ),
    },
    {
      key: "minStockLevel",
      header: "Min stock",
      align: "right",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground tabular-nums">{row.minStockLevel}</span>,
    },
    {
      key: "status",
      header: "Status",
      hideBelow: "lg",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "updatedAt",
      header: "Updated",
      hideBelow: "xl",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.updatedAt)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only lg:not-sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <>
          {/* Mobile iyo tablet: hal menu */}
          <div className="lg:hidden">
            <RowActions actions={getActions(row)} />
          </div>
          {/* Desktop: icons */}
          <div className="hidden lg:block">
            <InlineActions actions={getActions(row)} />
          </div>
        </>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<Package className="size-6" />}
      emptyTitle="No products found"
      emptyDescription="Try adjusting your filters or add a new product."
      onRowClick={(row) => router.push(`/products/${row.id}`)}
    />
  );
}
