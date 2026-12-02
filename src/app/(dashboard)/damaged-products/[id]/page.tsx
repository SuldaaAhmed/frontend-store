import type { Metadata } from "next";

import { DamagedProductDetailsView } from "@/features/damaged-products/components/damaged-product-details-view";

export const metadata: Metadata = { title: "Damage report" };

export default async function DamagedProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DamagedProductDetailsView recordId={id} />;
}
