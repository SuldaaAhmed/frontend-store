import type { Metadata } from "next";

import { CategoryFormView } from "@/features/categories/components/category-form-view";

export const metadata: Metadata = { title: "Edit category" };

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoryFormView categoryId={id} />;
}
