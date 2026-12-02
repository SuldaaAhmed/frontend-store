import type { Metadata } from "next";

import { NewAdjustmentView } from "@/features/adjustments/components/new-adjustment-view";

export const metadata: Metadata = { title: "Request adjustment" };

export default async function NewAdjustmentPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>;
}) {
  const { productId } = await searchParams;
  return <NewAdjustmentView defaultProductId={productId} />;
}
