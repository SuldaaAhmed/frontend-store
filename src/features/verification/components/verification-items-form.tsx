"use client";

import { useFieldArray, useWatch, type UseFormReturn } from "react-hook-form";
import { ComboboxField, TextField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProductOptions } from "@/features/products/hooks/use-products";
import type { VerificationFormSchema } from "../schemas/verification.schema";

export function VerificationItemsForm({ form }: { form: UseFormReturn<VerificationFormSchema> }) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });
  const items = useWatch({ control: form.control, name: "items" });
  const { data, isLoading, error, refetch } = useProductOptions();
  const options = (data ?? []).map(p => ({ value: p.id, label: p.name, description: p.quantity + " " + p.unit + " on hand" }));
  if (error) return <Button type="button" onClick={() => void refetch()}>Retry loading products</Button>;
  return (
    <div className="space-y-4">
      <p className="text-sm">Count physical units, including reserved stock. Enter zero only when none are present.</p>
      {fields.map((field, index) => {
        const product = data?.find(p => p.id === items[index]?.productId);
        const count = items[index]?.physicalQuantity;
        return (
          <fieldset className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2" key={field.id}>
            <ComboboxField control={form.control} name={`items.${index}.productId`} label="Product *" options={options} disabled={isLoading} />
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor={field.id}>Physical quantity *</label>
              <Input id={field.id} type="number" min={0} step={1} required {...form.register(`items.${index}.physicalQuantity`, { valueAsNumber: true })} />
              <p role="alert" className="text-sm text-destructive">{form.formState.errors.items?.[index]?.physicalQuantity?.message}</p>
              {product && Number.isInteger(count) && <p className="text-sm">On hand {product.quantity} {product.unit}. Difference {count - product.quantity}.</p>}
            </div>
            <TextField control={form.control} name={`items.${index}.note`} label="Item note" />
            {fields.length > 1 && <Button type="button" variant="outline" onClick={() => remove(index)}>Remove item</Button>}
          </fieldset>
        );
      })}
      <Button type="button" variant="outline" onClick={() => append({ productId: "", physicalQuantity: NaN, note: "" })}>Add product</Button>
    </div>
  );
}
