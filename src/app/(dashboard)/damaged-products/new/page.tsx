import type { Metadata } from "next";

import { NewDamagedProductView } from "@/features/damaged-products/components/new-damaged-product-view";

export const metadata: Metadata = { title: "Report damage" };

export default async function NewDamagedProductPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>;
}) {
  const { productId } = await searchParams;
  return <NewDamagedProductView defaultProductId={productId} />;
}
