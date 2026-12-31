"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useProduct } from "@/features/products/hooks/use-products";
import { ProductForm } from "@/features/products/components/product-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface ProductFormViewProps {
  productId?: string;
}

/** Create / edit product page body. */
export function ProductFormView({ productId }: ProductFormViewProps) {
  const router = useFormNavigation();
  const isEdit = Boolean(productId);
  const { data: product, isLoading, error, refetch } = useProduct(productId);

  if (isEdit && isLoading) return <PageLoader label="Loading product…" />;
  if (isEdit && (error || !product)) {
    return <ErrorState error={error} title="Product not found" onRetry={() => void refetch()} />;
  }

  const backHref = isEdit && product ? `/products/${product.id}` : "/products";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={isEdit ? `Edit ${product?.name ?? "product"}` : "New product"}
        description={isEdit ? "Update catalogue, pricing and stock configuration." : "Add a new product to your catalogue."}
        backHref={backHref}
        backLabel={isEdit ? "Back to product" : "Back to products"}
      />
      <Card>
        <CardHeader>
          <CardTitle>Product details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductForm
            product={product}
            submitLabel={isEdit ? "Save changes" : "Create product"}
            onSuccess={(saved) => {
              const id = isEdit ? productId : (saved as { id?: string } | null)?.id;
              router.push(id ? `/products/${id}` : "/products");
              router.refresh();
            }}
            onCancel={() => router.push(backHref)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
