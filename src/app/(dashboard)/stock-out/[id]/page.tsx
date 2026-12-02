import type { Metadata } from "next";

import { StockOutDetailsView } from "@/features/stock-out/components/stock-out-details-view";

export const metadata: Metadata = { title: "Stock-out record" };

export default async function StockOutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StockOutDetailsView recordId={id} />;
}
