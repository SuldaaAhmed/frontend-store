"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Package, SlidersHorizontal, StickyNote } from "lucide-react";

import { cn } from "@/lib/utils";
import { ADJUSTMENT_REASON_LABELS, ADJUSTMENT_TYPE_LABELS, optionsFromLabels, type AdjustmentReason, type AdjustmentType } from "@/lib/constants";
import { formatQuantity } from "@/lib/formatters";
import {
  adjustmentDefaultValues,
  adjustmentSchema,
  type AdjustmentFormSchema,
} from "@/features/adjustments/schemas/adjustment.schema";
import { useCreateAdjustment } from "@/features/adjustments/hooks/use-adjustments";
import { useProductOptions } from "@/features/products/hooks/use-products";
import {
  ComboboxField,
  FormActions,
  FormRow,
  FormSection,
  NumberField,
  RadioGroupField,
  SelectField,
  TextareaField,
} from "@/components/shared/form-fields";

export interface AdjustmentFormProps {
  defaultProductId?: string;
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const TYPE_OPTIONS: { value: AdjustmentType; label: string; description: string }[] = [
  { value: "increase", label: ADJUSTMENT_TYPE_LABELS.increase, description: "Add units — found stock, mis-pick returned, etc." },
  { value: "decrease", label: ADJUSTMENT_TYPE_LABELS.decrease, description: "Remove units — loss, expiry, theft, count error…" },
  { value: "recount", label: ADJUSTMENT_TYPE_LABELS.recount, description: "Set the stock to an exact counted quantity" },
];

export function AdjustmentForm({ defaultProductId, onSuccess, onCancel, className, submitLabel }: AdjustmentFormProps) {
  const createAdjustment = useCreateAdjustment();
  const { data: products, isLoading: productsLoading } = useProductOptions();

  const form = useForm<AdjustmentFormSchema>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: { ...adjustmentDefaultValues, productId: defaultProductId ?? "" },
    mode: "onTouched",
  });

  const productId = useWatch({ control: form.control, name: "productId" });
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 0;
  const type = useWatch({ control: form.control, name: "type" });

  const selectedProduct = products?.find((product) => product.id === productId);
  const insufficient = Boolean(selectedProduct && type === "decrease" && quantity > selectedProduct.quantity);
  const projected = selectedProduct
    ? type === "increase"
      ? selectedProduct.quantity + quantity
      : type === "decrease"
        ? Math.max(0, selectedProduct.quantity - quantity)
        : quantity
    : null;

  const onSubmit = async (values: AdjustmentFormSchema) => {
    const result = await createAdjustment.mutateAsync({
      productId: values.productId,
      type: values.type,
      quantity: values.quantity,
      reason: values.reason,
      note: values.note?.trim() || undefined,
    });
    form.reset({ ...adjustmentDefaultValues, productId: "" });
    onSuccess?.(result);
  };

  const productOptions = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.quantity, product.unit)} on hand`,
    keywords: [product.category?.name ?? ""],
  }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Product" description="Which product's stock is being corrected." icon={Package}>
          <FormRow cols={2}>
            <ComboboxField
              control={form.control}
              name="productId"
              label="Product"
              options={productOptions}
              placeholder={productsLoading ? "Loading products…" : "Search by name or SKU"}
              searchPlaceholder="Search products…"
              loading={productsLoading}
              required
            />
          </FormRow>
          {selectedProduct && (
            <p className="text-muted-foreground text-sm">
              Currently <strong className="text-foreground">{formatQuantity(selectedProduct.quantity, selectedProduct.unit)}</strong> on hand · after approval:{" "}
              <strong className={cn(insufficient ? "text-destructive" : "text-foreground")}>{formatQuantity(projected ?? 0, selectedProduct.unit)}</strong>
            </p>
          )}
        </FormSection>

        <FormSection title="Correction" description="What kind of change and how large." icon={SlidersHorizontal}>
          <RadioGroupField control={form.control} name="type" options={TYPE_OPTIONS} orientation="horizontal" />
          <FormRow cols={2} className="mt-4">
            <NumberField
              control={form.control}
              name="quantity"
              label={type === "recount" ? "Counted quantity" : `Quantity${selectedProduct ? ` (${selectedProduct.unit})` : ""}`}
              min={type === "recount" ? 0 : 1}
              max={type === "decrease" ? selectedProduct?.quantity || undefined : undefined}
              required
              suffix={selectedProduct?.unit}
              description={type === "recount" ? "The stock level will be set to exactly this number." : undefined}
            />
            <SelectField control={form.control} name="reason" label="Reason" options={optionsFromLabels(ADJUSTMENT_REASON_LABELS).filter((option) => option.value !== ("" as AdjustmentReason))} required />
          </FormRow>
        </FormSection>

        <FormSection title="Notes" description="Explain the correction for the reviewer." icon={StickyNote}>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Physical count found 42, system shows 45. Three broken in transit…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? "Request adjustment"}
        isSubmitting={createAdjustment.isPending}
        submitDisabled={insufficient}
      />
    </form>
  );
}
