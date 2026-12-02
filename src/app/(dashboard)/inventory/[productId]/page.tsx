import type { Metadata } from "next";

import { InventoryDetailsView } from "@/features/inventory/components/inventory-details-view";

export const metadata: Metadata = { title: "Inventory item" };

export default async function InventoryItemPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <InventoryDetailsView productId={productId} />;
}
