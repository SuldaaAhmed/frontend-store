import type { Metadata } from "next";

import { NewStockInView } from "@/features/stock-in/components/new-stock-in-view";

export const metadata: Metadata = { title: "Record stock in" };

const TYPES = ["purchase", "opening_balance", "customer_return", "transfer_in"] as const;

export default async function NewStockInPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; type?: string }>;
}) {
  const { productId, type } = await searchParams;
  const defaultType = (TYPES as readonly string[]).includes(type ?? "") ? (type as (typeof TYPES)[number]) : undefined;
  return <NewStockInView defaultProductId={productId} defaultType={defaultType} />;
}
