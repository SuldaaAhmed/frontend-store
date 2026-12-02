"use client";

import { useRouter } from "next/navigation";

import { useCategory, useDeleteCategory } from "@/features/categories/hooks/use-categories";
import { CategoryDetails } from "@/features/categories/components/category-details";
import { useConfirm } from "@/hooks/use-confirm";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface CategoryDetailsViewProps {
  categoryId: string;
}

/** Category detail page body: loads the record, renders details and handles delete. */
export function CategoryDetailsView({ categoryId }: CategoryDetailsViewProps) {
  const router = useRouter();
  const { data: category, isLoading, error, refetch } = useCategory(categoryId);
  const deleteCategory = useDeleteCategory();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading category…" />;
  if (error || !category) {
    return <ErrorState error={error} title="Category not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete "${category.name}"?`,
      description:
        category.productCount > 0
          ? `This category still has ${category.productCount} product(s). Reassign them before deleting.`
          : "This action cannot be undone.",
      confirmText: "Delete category",
      variant: "destructive",
      onConfirm: () => deleteCategory.mutateAsync(category.id).then(() => undefined),
    });
    if (ok) {
      router.push("/categories");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={category.name}
        backHref="/categories"
        backLabel="Back to categories"
      />
      <CategoryDetails category={category} onDelete={() => void handleDelete()} />
      {dialog}
    </div>
  );
}
