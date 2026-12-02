import type { Metadata } from "next";

import { NewStockOutView } from "@/features/stock-out/components/new-stock-out-view";

export const metadata: Metadata = { title: "Issue stock" };

const TYPES = ["credit_sale", "cash_sale", "sample", "transfer_out", "delivery"] as const;

export default async function NewStockOutPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; customerId?: string; type?: string }>;
}) {
  const { productId, customerId, type } = await searchParams;
  const defaultType = (TYPES as readonly string[]).includes(type ?? "") ? (type as (typeof TYPES)[number]) : undefined;
  return <NewStockOutView defaultProductId={productId} defaultCustomerId={customerId} defaultType={defaultType} />;
}
