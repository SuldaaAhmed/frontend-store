"use client";

import { useFieldArray, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProductOptions } from "@/features/products/hooks/use-products";

export interface VerificationItemsFormProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
}

/**
 * Repeatable editor for verification line items. The product name is a searchable
 * datalist (seeded from the catalogue) so reviewers can pick SKUs quickly.
 */
export function VerificationItemsForm<TFieldValues extends FieldValues = FieldValues>({ control, name }: VerificationItemsFormProps<TFieldValues>) {
  const { fields, append, remove, update } = useFieldArray({
    control: control as never,
    name: name as never,
  });
  const { data: products } = useProductOptions();


  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold">Items to verify</h4>
          <p className="text-muted-foreground text-xs">List each product and the quantity you expect to find.</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => append({ productName: "", expectedQuantity: 1, receivedQuantity: null, note: "" } as never)}
        >
          <Plus className="size-4" />
          Add item
        </Button>
      </div>

      <datalist id="verification-product-options">
        {(products ?? []).map((product) => (
          <option key={product.id} value={product.name} />
        ))}
      </datalist>

      <ul className="space-y-2">
        {fields.map((field, index) => {
          const item = field as unknown as { id: string; productName: string; expectedQuantity: number; note?: string };
          return (
            <li key={field.id} className="grid grid-cols-1 gap-2 rounded-lg border p-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)_auto] lg:items-end">
              <div className="space-y-1">
                <Label htmlFor={`${name}.${index}.productName`} className="text-xs">Product</Label>
                <Input
                  id={`${name}.${index}.productName`}
                  list="verification-product-options"
                  value={item.productName}
                  onChange={(event) => {
                    const value = event.target.value;
                    update(index, { ...item, productName: value } as never);
                  }}
                  placeholder="Search product…"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`${name}.${index}.expectedQuantity`} className="text-xs">Expected</Label>
                <Input
                  id={`${name}.${index}.expectedQuantity`}
                  type="number"
                  min={1}
                  step={1}
                  value={item.expectedQuantity}
                  onChange={(event) => update(index, { ...item, expectedQuantity: Number(event.target.value) } as never)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`${name}.${index}.note`} className="text-xs">Note</Label>
                <Input
                  id={`${name}.${index}.note`}
                  value={item.note ?? ""}
                  onChange={(event) => update(index, { ...item, note: event.target.value } as never)}
                  placeholder="optional"
                  maxLength={200}
                />
              </div>
              <Button type="button" size="icon" variant="ghost" onClick={() => remove(index)} disabled={fields.length === 1} aria-label="Remove item" className="text-muted-foreground hover:text-destructive">
                <Trash2 className="size-4" />
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
