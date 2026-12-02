import type { Metadata } from "next";

import { CustomerFormView } from "@/features/customers/components/customer-form-view";

export const metadata: Metadata = { title: "Edit customer" };

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerFormView customerId={id} />;
}
