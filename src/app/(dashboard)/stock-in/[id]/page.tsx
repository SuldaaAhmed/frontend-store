import type { Metadata } from "next";

import { StockInDetailsView } from "@/features/stock-in/components/stock-in-details-view";

export const metadata: Metadata = { title: "Stock-in record" };

export default async function StockInDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StockInDetailsView recordId={id} />;
}
