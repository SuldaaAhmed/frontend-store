"use client";

import Link from "next/link";
import { History, Pencil, Trash2 } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Product } from "@/features/products/types/product.types";
import { ProductStockSummary } from "@/features/products/components/product-stock-summary";
import { ProductHistory } from "@/features/products/components/product-history";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { StatusBadge, StockStatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface ProductDetailsProps {
  product: Product;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ProductDetails({ product, onEdit, onDelete }: ProductDetailsProps) {
  return (
    <div className="space-y-6">
      <ProductStockSummary productId={product.id} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <DetailSection
            title="Product information"
            description="Catalogue details and stock configuration"
            actions={
              <div className="flex gap-2">
                <PermissionGuard permission={PERMISSIONS.PRODUCT_UPDATE}>
                  <Button variant="outline" size="sm" onClick={onEdit}>
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                </PermissionGuard>
                <PermissionGuard permission={PERMISSIONS.PRODUCT_DELETE}>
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
                { label: "Name", value: product.name, span: 2 },
                { label: "Category", value: <Link href={`/categories/${product.categoryId}`} className="hover:text-primary">{product.category?.name ?? "—"}</Link> },
                { label: "Unit", value: product.unit },
                { label: "Stock status", value: <StockStatusBadge quantity={product.quantity} minStockLevel={product.minStockLevel} /> },
                { label: "Record status", value: <StatusBadge status={product.status} /> },
                { label: "Current stock", value: formatQuantity(product.quantity, product.unit) },
                { label: "Minimum level", value: formatNumberSafe(product.minStockLevel) },
                { label: "Created", value: formatDate(product.createdAt) },
                { label: "Updated", value: formatDate(product.updatedAt) },
              ]}
            />
          </DetailSection>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Stock snapshot</CardTitle>
            <CardDescription>Live position for this product</CardDescription>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={1}
              bordered
              items={[
                { label: "On hand", value: <span className="tabular-nums">{formatQuantity(product.quantity, product.unit)}</span> },
                { label: "Minimum level", value: <span className="tabular-nums">{product.minStockLevel}</span> },
                { label: "Shortfall vs. min", value: <span className="tabular-nums">{Math.max(0, product.minStockLevel - product.quantity)}</span> },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent stock movements</CardTitle>
          <CardDescription>The latest 10 movements recorded for this product</CardDescription>
          <CardAction>
            <Button asChild variant="outline" size="sm">
              <Link href={`/products/${product.id}/history`}>
                <History className="size-4" />
                Full history
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ProductHistory productId={product.id} compact limit={10} />
        </CardContent>
      </Card>
    </div>
  );
}

function formatNumberSafe(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}
