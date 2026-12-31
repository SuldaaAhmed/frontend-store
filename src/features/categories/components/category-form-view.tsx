"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useCategory } from "@/features/categories/hooks/use-categories";
import { CategoryForm } from "@/features/categories/components/category-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface CategoryFormViewProps {
  /** When provided the view edits an existing category; otherwise it creates one. */
  categoryId?: string;
}

/** Create / edit category page body. */
export function CategoryFormView({ categoryId }: CategoryFormViewProps) {
  const router = useFormNavigation();
  const isEdit = Boolean(categoryId);
  const { data: category, isLoading, error, refetch } = useCategory(categoryId);

  if (isEdit && isLoading) return <PageLoader label="Loading category…" />;
  if (isEdit && (error || !category)) {
    return <ErrorState error={error} title="Category not found" onRetry={() => void refetch()} />;
  }

  const backHref = isEdit && category ? `/categories/${category.id}` : "/categories";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title={isEdit ? `Edit ${category?.name ?? "category"}` : "New category"}
        description={isEdit ? "Update category information." : "Create a category to group related products."}
        backHref={backHref}
        backLabel={isEdit ? "Back to category" : "Back to categories"}
      />
      <Card>
        <CardHeader>
          <CardTitle>Category information</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryForm
            category={category}
            submitLabel={isEdit ? "Save changes" : "Create category"}
            onSuccess={(saved) => {
              const id = isEdit ? categoryId : (saved as { id?: string } | null)?.id;
              router.push(id ? `/categories/${id}` : "/categories");
              router.refresh();
            }}
            onCancel={() => router.push(backHref)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
