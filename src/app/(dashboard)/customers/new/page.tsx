import type { Metadata } from "next";

import { CustomerFormView } from "@/features/customers/components/customer-form-view";

export const metadata: Metadata = { title: "New customer" };

export default function NewCustomerPage() {
  return <CustomerFormView />;
}
