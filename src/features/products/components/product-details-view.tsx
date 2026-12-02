"use client";

import { useRouter } from "next/navigation";

import { useDeleteProduct, useProduct } from "@/features/products/hooks/use-products";
import { ProductDetails } from "@/features/products/components/product-details";
import { useConfirm } from "@/hooks/use-confirm";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StockStatusBadge } from "@/components/shared/status-badge";

export interface ProductDetailsViewProps {
  productId: string;
}

/** Product detail page body. */
export function ProductDetailsView({ productId }: ProductDetailsViewProps) {
  const router = useRouter();
  const { data: product, isLoading, error, refetch } = useProduct(productId);
  const deleteProduct = useDeleteProduct();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading product…" />;
  if (error || !product) {
    return <ErrorState error={error} title="Product not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete "${product.name}"?`,
      description: "Stock history for this product will also be removed. This cannot be undone.",
      confirmText: "Delete product",
      variant: "destructive",
      onConfirm: () => deleteProduct.mutateAsync(product.id).then(() => undefined),
    });
    if (ok) {
      router.push("/products");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={product.name}
        description={`${product.category?.name ?? "Uncategorised"} · ${product.sku}`}
        backHref="/products"
        backLabel="Back to products"
        badge={<StockStatusBadge quantity={product.quantity} minStockLevel={product.minStockLevel} />}
      />
      <ProductDetails product={product} onEdit={() => router.push(`/products/${product.id}/edit`)} onDelete={() => void handleDelete()} />
      {dialog}
    </div>
  );
}
