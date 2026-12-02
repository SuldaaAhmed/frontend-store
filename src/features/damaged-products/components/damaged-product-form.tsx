"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, PackageX, StickyNote } from "lucide-react";

import { cn } from "@/lib/utils";
import { DAMAGED_CAUSE_LABELS, STORAGE_LOCATIONS, optionsFromLabels, type DamagedCause } from "@/lib/constants";
import { formatQuantity } from "@/lib/formatters";
import {
  damagedProductDefaultValues,
  damagedProductSchema,
  type DamagedProductFormSchema,
} from "@/features/damaged-products/schemas/damaged-product.schema";
import { useCreateDamagedProduct } from "@/features/damaged-products/hooks/use-damaged-products";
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

export interface DamagedProductFormProps {
  defaultProductId?: string;
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

export function DamagedProductForm({ defaultProductId, onSuccess, onCancel, className, submitLabel }: DamagedProductFormProps) {
  const createDamaged = useCreateDamagedProduct();
  const { data: products, isLoading: productsLoading } = useProductOptions();

  const form = useForm<DamagedProductFormSchema>({
    resolver: zodResolver(damagedProductSchema),
    defaultValues: { ...damagedProductDefaultValues, productId: defaultProductId ?? "" },
    mode: "onTouched",
  });

  const productId = useWatch({ control: form.control, name: "productId" });
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 0;
  const selectedProduct = products?.find((product) => product.id === productId);
  const insufficient = Boolean(selectedProduct && quantity > selectedProduct.quantity);

  const onSubmit = async (values: DamagedProductFormSchema) => {
    const result = await createDamaged.mutateAsync({
      productId: values.productId,
      quantity: values.quantity,
      cause: values.cause,
      location: values.location?.trim() || undefined,
      note: values.note?.trim() || undefined,
    });
    form.reset({ ...damagedProductDefaultValues, productId: "" });
    onSuccess?.(result);
  };

  const productOptions = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.quantity, product.unit)} on hand`,
    keywords: [product.category?.name ?? ""],
  }));

  const causeOptions = optionsFromLabels(DAMAGED_CAUSE_LABELS).map((option) => ({
    value: option.value as DamagedCause,
    label: option.label,
    description: CAUSE_HINTS[option.value as DamagedCause],
  }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Product" description="Which product was damaged and how many units." icon={PackageX}>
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
            <NumberField
              control={form.control}
              name="quantity"
              label={`Damaged quantity${selectedProduct ? ` (${selectedProduct.unit})` : ""}`}
              min={1}
              max={selectedProduct?.quantity || undefined}
              required
              suffix={selectedProduct?.unit}
            />
          </FormRow>
          {selectedProduct && (
            <p className={cn("text-sm", insufficient ? "text-destructive" : "text-muted-foreground")}>
              {formatQuantity(selectedProduct.quantity, selectedProduct.unit)} on hand
              {insufficient && <span className="text-destructive"> · exceeds stock on hand</span>}
            </p>
          )}
        </FormSection>

        <FormSection title="Cause" description="Why the goods are unusable." icon={StickyNote}>
          <RadioGroupField control={form.control} name="cause" options={causeOptions} orientation="horizontal" />
        </FormSection>

        <FormSection title="Location & notes" description="Where the damage was found and any other detail." icon={MapPin}>
          <FormRow cols={2}>
            <SelectField control={form.control} name="location" label="Location" options={STORAGE_LOCATIONS.map((location) => ({ value: location, label: location }))} placeholder={selectedProduct?.location ?? "Select a location"} />
            <div />
          </FormRow>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Broken pallet, expired batch, water damage in aisle 3…" rows={3} maxLength={500} className="mt-4" />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? "Report damage"}
        isSubmitting={createDamaged.isPending}
        submitDisabled={insufficient}
      />
    </form>
  );
}

const CAUSE_HINTS: Record<DamagedCause, string | undefined> = {
  broken: "Physically broken or crushed",
  expired: "Past its use-by date",
  spoiled: "Spoiled — perishables, moisture, mould",
  water_damage: "Water or liquid damage",
  damaged_in_transit: "Damaged while being transported",
  other: "Something else — explain in the note",
};
