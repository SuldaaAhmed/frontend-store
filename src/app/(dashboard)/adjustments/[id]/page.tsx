import type { Metadata } from "next";

import { AdjustmentDetailsView } from "@/features/adjustments/components/adjustment-details-view";

export const metadata: Metadata = { title: "Adjustment" };

export default async function AdjustmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdjustmentDetailsView adjustmentId={id} />;
}
