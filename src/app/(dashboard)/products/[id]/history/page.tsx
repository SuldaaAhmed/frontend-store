import type { Metadata } from "next";

import { ProductHistoryView } from "@/features/products/components/product-history-view";

export const metadata: Metadata = { title: "Product stock history" };

export default async function ProductHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductHistoryView productId={id} />;
}
