"use client";

import { format } from "date-fns";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { STOCK_IN_TYPE_LABELS, optionsFromLabels, type StockInType } from "@/lib/constants";
import type { CreateStockInInput, StockInRecord } from "@/features/stock-in/types/stock-in.types";
import { stockInSchema, type StockInFormSchema } from "@/features/stock-in/schemas/stock-in.schema";
import { useCreateStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import {
  ComboboxField, DateField, FormActions, FormRow, FormSection,
  NumberField, RadioGroupField, TextareaField, TextField,
} from "@/components/shared/form-fields";

export interface StockInFormProps {
  type?: StockInType;
  defaultProductId?: string;
  onSuccess?: (record: StockInRecord) => void;
  onCancel?: () => void;
}

const emptyItem = { productId: "", receivedQuantity: 1, note: "" };

function toPayload(values: StockInFormSchema): CreateStockInInput {
  const common = {
    date: values.date ? format(values.date, "yyyy-MM-dd") : undefined,
    note: values.note || undefined,
  };
  const type = values.type;
  if (type === "transfer_in") {
    return {
      ...common, type, sourceStoreName: values.sourceStoreName,
      contactPerson: values.contactPerson || undefined,
      phone: values.phone || undefined,
      transferReference: values.transferReference || undefined,
      items: values.items.map(({ receivedQuantity, ...item }) => ({ ...item, receivedQuantity: receivedQuantity! })),
    };
  }
  const product = { ...common, productId: values.productId, quantity: values.quantity! };
  if (type === "purchase") {
    return { ...product, type, supplierName: values.supplierName, invoiceNumber: values.invoiceNumber || undefined };
  }
  if (type === "customer_return") {
    return { ...product, type, customerId: values.customerId, returnReason: values.returnReason };
  }
  return { ...product, type };
}

export function StockInForm({ type: fixedType, defaultProductId = "", onSuccess, onCancel }: StockInFormProps) {
  const create = useCreateStockIn();
  const form = useForm<StockInFormSchema>({
    resolver: zodResolver(stockInSchema),
    defaultValues: {
      type: fixedType ?? "purchase",
      productId: defaultProductId,
      quantity: 1,
      supplierName: "",
      invoiceNumber: "",
      customerId: "",
      returnReason: "",
      sourceStoreName: "",
      items: [{ ...emptyItem, productId: defaultProductId }],
    },
  });
  const { control } = form;
  const type = useWatch({ control, name: "type" });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const products = useProductOptions();
  const customers = useCustomerOptions(type === "customer_return");
  const productOptions = (products.data ?? [])
    .filter((product) => product.status === "active")
    .map((product) => ({
      value: product.id,
      label: product.name,
      description: `${product.quantity} ${product.unit} on hand`,
    }));

  return (
    <form className="space-y-6" noValidate onSubmit={form.handleSubmit((values) => {
      create.mutate(toPayload(values), { onSuccess });
    })}>
      {!fixedType && (
        <RadioGroupField control={control} name="type" label="Stock In type"
          options={optionsFromLabels(STOCK_IN_TYPE_LABELS)} orientation="horizontal" />
      )}
      {products.error && <ErrorState error={products.error} onRetry={() => void products.refetch()} />}
      {type === "transfer_in" ? (
        <>
          <FormSection title="Source store">
            <FormRow cols={2}>
              <TextField control={control} name="sourceStoreName" label="Source store" required />
              <TextField control={control} name="contactPerson" label="Contact person" />
              <TextField control={control} name="phone" label="Phone" />
              <TextField control={control} name="transferReference" label="Transfer reference" />
            </FormRow>
          </FormSection>
          <FormSection title="Products received">
            {fields.map((field, index) => (
              <fieldset key={field.id} className="space-y-3 rounded-lg border p-4">
                <legend className="px-1">Product {index + 1}</legend>
                <FormRow cols={2}>
                  <ComboboxField control={control} name={`items.${index}.productId`} label="Product"
                    options={productOptions} loading={products.isLoading} required />
                  <NumberField control={control} name={`items.${index}.expectedQuantity`} label="Expected quantity" min={1} allowEmpty />
                  <NumberField control={control} name={`items.${index}.receivedQuantity`} label="Received quantity" min={1} required />
                  <TextField control={control} name={`items.${index}.note`} label="Item note" />
                </FormRow>
                {fields.length > 1 && <Button type="button" variant="outline" onClick={() => remove(index)}>Remove item</Button>}
              </fieldset>
            ))}
            <Button type="button" variant="outline" disabled={fields.length >= 100} onClick={() => append(emptyItem)}>
              Add product
            </Button>
          </FormSection>
        </>
      ) : (
        <FormRow cols={2}>
          <ComboboxField control={control} name="productId" label="Product" options={productOptions}
            loading={products.isLoading} required />
          <NumberField control={control} name="quantity" label="Quantity" min={1} required />
          {type === "purchase" && (
            <>
              <TextField control={control} name="supplierName" label="Supplier name" required />
              <TextField control={control} name="invoiceNumber" label="Invoice number" />
            </>
          )}
          {type === "customer_return" && (
            <>
              {customers.error && <ErrorState error={customers.error} onRetry={() => void customers.refetch()} />}
              <ComboboxField control={control} name="customerId" label="Customer" required
                options={(customers.data ?? []).filter(({ status }) => status === "active").map(({ id, name }) => ({ value: id, label: name }))}
                loading={customers.isLoading} />
              <TextareaField control={control} name="returnReason" label="Return reason" required />
            </>
          )}
        </FormRow>
      )}
      <DateField control={control} name="date" label="Receipt date" />
      <TextareaField control={control} name="note" label="Note" />
      <FormActions onCancel={onCancel} submitLabel="Save" isSubmitting={create.isPending} />
    </form>
  );
}

export function NewStockForm(props: Omit<StockInFormProps, "type">) {
  return <StockInForm {...props} type="purchase" />;
}

export function OpeningBalanceForm(props: Omit<StockInFormProps, "type">) {
  return <StockInForm {...props} type="opening_balance" />;
}

export function CustomerReturnForm(props: Omit<StockInFormProps, "type">) {
  return <StockInForm {...props} type="customer_return" />;
}

export function TransferInForm(props: Omit<StockInFormProps, "type">) {
  return <StockInForm {...props} type="transfer_in" />;
}
