import type { Metadata } from "next";

import { EditStockInView } from "@/features/stock-in/components/edit-stock-in-view";

export const metadata: Metadata = { title: "Edit stock-in record" };

export default async function EditStockInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditStockInView recordId={id} />;
}
