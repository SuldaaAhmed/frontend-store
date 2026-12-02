import type { Metadata } from "next";

import { ProductDetailsView } from "@/features/products/components/product-details-view";

export const metadata: Metadata = { title: "Product details" };

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetailsView productId={id} />;
}
