"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, ShieldCheck, Trash2, UserCog } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { PERMISSIONS } from "@/lib/permissions";
import type { Role } from "@/features/roles/types/role.types";
import { Badge } from "@/components/ui/badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";

export interface RoleTableProps {
  data: Role[];
  isLoading?: boolean;
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
}

export function RoleTable({ data, isLoading, onEdit, onDelete }: RoleTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Role>[] = [
    {
      key: "name",
      header: "Role",
      sortable: true,
      cell: (row) => (
        <span className="flex items-center gap-2">
          <UserCog className="text-muted-foreground size-4" />
          <Link href={`/roles/${row.id}`} className="hover:text-primary font-medium">
            {row.name}
          </Link>
          {row.isSystem && (
            <Badge variant="outline" title="System roles cannot be deleted">
              System
            </Badge>
          )}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      hideBelow: "md",
      cell: (row) => <span className="text-muted-foreground block max-w-sm truncate">{row.description ?? "—"}</span>,
    },
    {
      key: "permissions",
      header: "Permissions",
      hideBelow: "lg",
      align: "left",
      cell: (row) => (
        <span className="flex flex-wrap items-center gap-1">
          <Badge variant="secondary">{row.permissions.length}</Badge>
          {row.permissions.slice(0, 3).map((permission) => (
            <Badge key={permission} variant="outline" className="font-mono text-[10px]">
              {permission}
            </Badge>
          ))}
          {row.permissions.length > 3 && <span className="text-muted-foreground text-xs">+{row.permissions.length - 3}</span>}
        </span>
      ),
    },
    {
      key: "userCount",
      header: "Users",
      align: "right",
      sortable: true,
      cell: (row) => <Link href={`/users?roleId=${row.id}`} className="hover:text-primary tabular-nums">{row.userCount}</Link>,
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
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/roles/${row.id}` },
            { label: "Permissions", icon: ShieldCheck, href: `/roles/${row.id}/permissions`, permission: PERMISSIONS.ROLE_UPDATE },
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.ROLE_UPDATE, onClick: () => onEdit?.(row) },
            { label: "Delete", icon: Trash2, variant: "destructive", permission: PERMISSIONS.ROLE_DELETE, hidden: row.isSystem, onClick: () => onDelete?.(row) },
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
      emptyIcon={<UserCog className="size-6" />}
      emptyTitle="No roles found"
      emptyDescription="Create a role to bundle permissions for a team function."
      onRowClick={(row) => router.push(`/roles/${row.id}`)}
    />
  );
}
