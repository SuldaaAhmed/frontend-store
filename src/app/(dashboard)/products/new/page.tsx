import type { Metadata } from "next";

import { ProductFormView } from "@/features/products/components/product-form-view";

export const metadata: Metadata = { title: "New product" };

export default function NewProductPage() {
  return <ProductFormView />;
}
