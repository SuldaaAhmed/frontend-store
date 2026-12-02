import type { Metadata } from "next";

import { CategoryDetailsView } from "@/features/categories/components/category-details-view";

export const metadata: Metadata = { title: "Category details" };

export default async function CategoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoryDetailsView categoryId={id} />;
}
