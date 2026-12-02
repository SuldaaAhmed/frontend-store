"use client";

import Link from "next/link";
import { Package, Pencil, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { PERMISSIONS } from "@/lib/permissions";
import type { Category } from "@/features/categories/types/category.types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface CategoryDetailsProps {
  category: Category;
  onEdit?: () => void;
  onDelete?: () => void;
  loading?: boolean;
}

export function CategoryDetails({ category, onEdit, onDelete, loading }: CategoryDetailsProps) {
  return (
    <div className="space-y-6">
      <StatCardGrid className="lg:grid-cols-3">
        <StatCard title="Products in category" value={category.productCount} icon={Package} tone="primary" loading={loading} to={`/products?categoryId=${category.id}`} />
        <StatCard title="Status" value={<StatusBadge status={category.status} />} loading={loading} />
        <StatCard title="Last updated" value={formatDate(category.updatedAt)} loading={loading} />
      </StatCardGrid>

      <DetailSection
        title="Category details"
        description="Basic information about this category"
        actions={
          <div className="flex gap-2">
            <PermissionGuard permission={PERMISSIONS.CATEGORY_UPDATE}>
              <Button asChild variant="outline" size="sm">
                <Link href={`/categories/${category.id}/edit`}>
                  <Pencil className="size-4" />
                  Edit
                </Link>
              </Button>
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.CATEGORY_DELETE}>
              <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={onDelete}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </PermissionGuard>
          </div>
        }
      >
        <DetailList
          columns={2}
          items={[
            { label: "Name", value: category.name },
            { label: "Created", value: formatDate(category.createdAt) },
            { label: "Updated", value: formatDate(category.updatedAt) },
          ]}
        />
      </DetailSection>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="text-muted-foreground text-sm">Browse products belonging to this category.</p>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/products?categoryId=${category.id}`}>
              <Package className="size-4" />
              View products
            </Link>
          </Button>
        </CardContent>
      </Card>

      {onEdit ? null : null}
    </div>
  );
}
