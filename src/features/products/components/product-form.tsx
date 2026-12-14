"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, Info } from "lucide-react";

import { ENTITY_STATUS_LABELS, PRODUCT_UNITS, optionsFromLabels } from "@/lib/constants";
import type { Product } from "@/features/products/types/product.types";
import {
  productDefaultValues,
  productSchema,
  type ProductFormSchema,
} from "@/features/products/schemas/product.schema";
import { usePermissions } from "@/hooks/use-permissions";
import { PERMISSIONS } from "@/lib/permissions";
import { useStoreSettings } from "@/features/settings/hooks/use-settings";
import { useCategoryOptions } from "@/features/categories/hooks/use-categories";
import { useCreateProduct, useUpdateProduct } from "@/features/products/hooks/use-products";
import {
  FormActions,
  FormRow,
  FormSection,
  NumberField,
  SelectField,
  TextField,
} from "@/components/shared/form-fields";

export interface ProductFormProps {
  product?: Product | null;
  onSuccess?: (product: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

function toFormValues(product: Product | null | undefined): ProductFormSchema {
  if (!product) return productDefaultValues;
  return {
    name: product.name,
    categoryId: product.categoryId,
    unit: product.unit,
    minStockLevel: product.minStockLevel,
    status: product.status,
  };
}

export function ProductForm({ product, onSuccess, onCancel, className, submitLabel }: ProductFormProps) {
  const isEdit = Boolean(product?.id);
  const { hasPermission } = usePermissions();
  const { data: store } = useStoreSettings(!isEdit && hasPermission(PERMISSIONS.SETTING_VIEW));
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: categories, isLoading: categoriesLoading } = useCategoryOptions();

  const form = useForm<ProductFormSchema>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
    mode: "onTouched",
  });

  const watchedStatus = useWatch({ control: form.control, name: "status" });

  React.useEffect(() => {
    if (product) form.reset(toFormValues(product));
    else if (store && !form.getFieldState("minStockLevel").isDirty) form.setValue("minStockLevel", store.lowStockThreshold);
  }, [product, form, store]);

  const onSubmit = async (values: ProductFormSchema) => {
    const payload: ProductFormSchema = { ...values, name: values.name.trim() };
    const result = isEdit && product
      ? await updateProduct.mutateAsync({ id: product.id, input: payload })
      : await createProduct.mutateAsync(payload);
    onSuccess?.(result);
  };

  const submitting = createProduct.isPending || updateProduct.isPending;
  const categoryOptions = (categories ?? []).map((category) => ({ value: category.id, label: category.name }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Basic information" description="How the product is identified in your catalogue." icon={Info}>
          <FormRow cols={2}>
            <TextField control={form.control} name="name" label="Product name" placeholder="e.g. Basmati Rice 5kg" required autoFocus />
            <SelectField
              control={form.control}
              name="categoryId"
              label="Category"
              options={categoryOptions}
              placeholder={categoriesLoading ? "Loading…" : "Select a category"}
              disabled={categoriesLoading}
              required
            />
            <SelectField
              control={form.control}
              name="unit"
              label="Unit of measure"
              options={optionsFromLabels(Object.fromEntries(PRODUCT_UNITS.map((u) => [u, u])))}
              required
            />
            <SelectField
              control={form.control}
              name="status"
              label="Status"
              options={optionsFromLabels(ENTITY_STATUS_LABELS)}
              required
              description={watchedStatus === "inactive" ? "Inactive products are hidden from stock-out forms." : undefined}
            />
          </FormRow>
        </FormSection>

        <FormSection
          title="Stock level"
          description={
            isEdit && product
              ? `Currently ${product.quantity} ${product.unit} on hand. Stock itself changes only through Stock In / Stock Out.`
              : "Stock itself is received through Stock In; this only sets the low-stock alert threshold."
          }
          icon={Boxes}
        >
          <FormRow cols={2}>
            <NumberField
              control={form.control}
              name="minStockLevel"
              label="Minimum stock level"
              min={0}
              required
              description="Low-stock alerts trigger at this level"
            />
          </FormRow>
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Create product")}
        isSubmitting={submitting}
      />
    </form>
  );
}
