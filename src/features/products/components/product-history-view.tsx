"use client";

import { useProduct } from "@/features/products/hooks/use-products";
import { ProductHistory } from "@/features/products/components/product-history";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StockStatusBadge } from "@/components/shared/status-badge";

export interface ProductHistoryViewProps {
  productId: string;
}

/** Full-page stock movement history for a product. */
export function ProductHistoryView({ productId }: ProductHistoryViewProps) {
  const { data: product, isLoading, error, refetch } = useProduct(productId);

  if (isLoading) return <PageLoader label="Loading product…" />;
  if (error || !product) {
    return <ErrorState error={error} title="Product not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Stock history"
        description={product.name}
        backHref={`/products/${product.id}`}
        backLabel="Back to product"
        badge={<StockStatusBadge quantity={product.quantity} minStockLevel={product.minStockLevel} />}
      />
      <Card>
        <CardHeader>
          <CardTitle>Movements</CardTitle>
          <CardDescription>Every stock in, stock out, adjustment and disposal recorded for this product</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductHistory productId={product.id} limit={20} />
        </CardContent>
      </Card>
    </div>
  );
}
