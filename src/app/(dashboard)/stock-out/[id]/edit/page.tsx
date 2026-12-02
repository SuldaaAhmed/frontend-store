import type { Metadata } from "next";

import { EditStockOutView } from "@/features/stock-out/components/edit-stock-out-view";

export const metadata: Metadata = { title: "Edit stock-out record" };

export default async function EditStockOutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditStockOutView recordId={id} />;
}
