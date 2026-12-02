"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Tags, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { PERMISSIONS } from "@/lib/permissions";
import type { Category } from "@/features/categories/types/category.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";

export interface CategoryTableProps {
  data: Category[];
  isLoading?: boolean;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
}

export function CategoryTable({ data, isLoading, onEdit, onDelete }: CategoryTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Category>[] = [
    {
      key: "name",
      header: "Category",
      sortable: true,
      cell: (row) => (
        <Link href={`/categories/${row.id}`} className="hover:text-primary block font-medium">
          {row.name}
        </Link>
      ),
    },
    {
      key: "productCount",
      header: "Products",
      align: "right",
      hideBelow: "md",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground tabular-nums">{row.productCount}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "updatedAt",
      header: "Updated",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.updatedAt)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/categories/${row.id}` },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.CATEGORY_UPDATE, onClick: () => onEdit?.(row) },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.CATEGORY_DELETE, onClick: () => onDelete?.(row) },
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
      emptyIcon={<Tags className="size-6" />}
      emptyTitle="No categories found"
      emptyDescription="Create your first category to organise products."
      onRowClick={(row) => router.push(`/categories/${row.id}`)}
    />
  );
}
