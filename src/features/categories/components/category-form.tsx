"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import type { Category } from "@/features/categories/types/category.types";
import {
  categoryDefaultValues,
  categorySchema,
  type CategoryFormSchema,
} from "@/features/categories/schemas/category.schema";
import {
  useCreateCategory,
  useUpdateCategory,
} from "@/features/categories/hooks/use-categories";
import {
  FormActions,
  FormRow,
  SelectField,
  TextField,
} from "@/components/shared/form-fields";

export interface CategoryFormProps {
  category?: Category | null;
  /** Called with the saved record. */
  onSuccess?: (category: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

export function CategoryForm({ category, onSuccess, onCancel, className, submitLabel }: CategoryFormProps) {
  const isEdit = Boolean(category?.id);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const form = useForm<CategoryFormSchema>({
    resolver: zodResolver(categorySchema),
    defaultValues: category
      ? {
          name: category.name,
          status: category.status,
        }
      : categoryDefaultValues,
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (category) {
      form.reset({ name: category.name, status: category.status });
    }
  }, [category, form]);

  const onSubmit = async (values: CategoryFormSchema) => {
    const payload = { ...values, name: values.name.trim() };
    if (isEdit && category) {
      const result = await updateCategory.mutateAsync({ id: category.id, input: payload });
      onSuccess?.(result);
    } else {
      const result = await createCategory.mutateAsync(payload);
      onSuccess?.(result);
    }
  };

  const submitting = createCategory.isPending || updateCategory.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-5">
        <FormRow cols={2}>
          <TextField
            control={form.control}
            name="name"
            label="Category name"
            placeholder="e.g. Beverages"
            required
            autoFocus
          />
          <SelectField
            control={form.control}
            name="status"
            label="Status"
            options={optionsFromLabels(ENTITY_STATUS_LABELS)}
            required
          />
        </FormRow>
      </div>
      <FormActions
        className="mt-6"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Create category")}
        isSubmitting={submitting}
      />
    </form>
  );
}
