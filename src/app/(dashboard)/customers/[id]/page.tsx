import type { Metadata } from "next";

import { CustomerDetailsView } from "@/features/customers/components/customer-details-view";

export const metadata: Metadata = { title: "Customer details" };

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerDetailsView customerId={id} />;
}
