import type { Metadata } from "next";

import { CategoryFormView } from "@/features/categories/components/category-form-view";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return <CategoryFormView />;
}
