"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, KeyRound, Pencil, ShieldCheck, Trash2, UserRound, Users } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { USER_STATUS_LABELS, type UserStatusValue } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { User } from "@/features/users/types/user.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function userInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function UserAvatar({ user, className }: { user: Pick<User, "name" | "avatarUrl">; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback className="bg-primary/10 text-primary text-xs">{userInitials(user.name) || <UserRound className="size-3.5" />}</AvatarFallback>
    </Avatar>
  );
}

export interface UserTableProps {
  data: User[];
  isLoading?: boolean;
  currentUserId?: string;
  onEdit?: (user: User) => void;
  onToggleStatus?: (user: User) => void;
  onDelete?: (user: User) => void;
}

export function UserTable({ data, isLoading, currentUserId, onEdit, onToggleStatus, onDelete }: UserTableProps) {
  const router = useRouter();

  const columns: ColumnDef<User>[] = [
    {
      key: "name",
      header: "User",
      sortable: true,
      cell: (row) => (
        <Link href={`/users/${row.id}`} className="hover:text-primary flex items-center gap-3">
          <UserAvatar user={row} className="size-8" />
          <span className="block min-w-0">
            <span className="flex items-center gap-1.5 truncate font-medium">
              {row.name}
              {row.id === currentUserId && <Badge variant="outline">You</Badge>}
            </span>
            <span className="text-muted-foreground block truncate text-xs">{row.email}</span>
          </span>
        </Link>
      ),
    },
    {
      key: "role.name",
      header: "Role",
      sortable: true,
      cell: (row) => (
        <Link href={`/roles/${row.roleId}/permissions`} className="hover:text-primary inline-flex items-center gap-1.5 text-sm">
          <ShieldCheck className="text-muted-foreground size-3.5" />
          {row.role?.name ?? "—"}
        </Link>
      ),
    },
    {
      key: "username",
      header: "Username",
      hideBelow: "lg",
      cell: (row) => <span className="text-muted-foreground">{row.username ?? "—"}</span>,
    },
    {
      key: "lastLoginAt",
      header: "Last login",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{row.lastLoginAt ? formatDate(row.lastLoginAt) : "Never"}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={USER_STATUS_LABELS[row.status as UserStatusValue] ?? row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/users/${row.id}` },
            ...(row.role?.name === "Super Admin" || row.id === currentUserId ? [] : [
            { label: "Edit", icon: Pencil, permission: PERMISSIONS.USER_UPDATE, onClick: () => onEdit?.(row) },
            {
              label: row.status === "active" ? "Deactivate" : "Activate",
              icon: KeyRound,
              permission: PERMISSIONS.USER_UPDATE,
              disabled: row.id === currentUserId,
              description: row.id === currentUserId ? "You cannot change your own status" : undefined,
              onClick: () => onToggleStatus?.(row),
            },
            ...(row.status === "active" && !onToggleStatus ? [{ label: "Deactivate", icon: Trash2, variant: "destructive", permission: PERMISSIONS.USER_DELETE, onClick: () => onDelete?.(row) }] : []),
            ]),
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
      emptyTitle="No users found"
      emptyDescription="Invite team members to help manage the store."
      onRowClick={(row) => router.push(`/users/${row.id}`)}
    />
  );
}
