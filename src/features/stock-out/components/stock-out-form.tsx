"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpFromLine, Banknote, Building2, MapPin, PackageCheck, StickyNote, Truck, UserRound, Gift } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatCurrency, formatQuantity } from "@/lib/formatters";
import { MOVEMENT_STATUS_LABELS, STORAGE_LOCATIONS, STOCK_OUT_TYPES, STOCK_OUT_TYPE_LABELS, optionsFromLabels, type StockOutType } from "@/lib/constants";
import type { StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import {
  stockOutDefaultValues,
  stockOutSchema,
  type StockOutFormSchema,
} from "@/features/stock-out/schemas/stock-out.schema";
import { useCreateStockOut, useUpdateStockOut } from "@/features/stock-out/hooks/use-stock-out";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
import { DeliveryStaffField } from "@/features/stock-out/components/delivery-staff-selector";
import {
  ComboboxField,
  FormActions,
  FormRow,
  FormSection,
  NumberField,
  RadioGroupField,
  TextareaField,
  TextField,
} from "@/components/shared/form-fields";

export interface StockOutFormProps {
  /** Lock the form to a specific stock-out type (hides the type selector). */
  type?: StockOutType;
  record?: StockOutRecord | null;
  defaultProductId?: string;
  defaultCustomerId?: string;
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const TYPE_META: Record<StockOutType, { label: string; description: string; icon: typeof Banknote }> = {
  credit_sale: { label: STOCK_OUT_TYPE_LABELS.credit_sale, description: "Issued to a customer on credit", icon: UserRound },
  cash_sale: { label: STOCK_OUT_TYPE_LABELS.cash_sale, description: "Sold and paid immediately", icon: Banknote },
  sample: { label: STOCK_OUT_TYPE_LABELS.sample, description: "Free sample given away", icon: Gift },
  transfer_out: { label: STOCK_OUT_TYPE_LABELS.transfer_out, description: "Moved to another location", icon: Truck },
  delivery: { label: STOCK_OUT_TYPE_LABELS.delivery, description: "Dispatched with a delivery rider", icon: PackageCheck },
};

function toFormValues(record: StockOutRecord | null | undefined, type: StockOutType, defaultProductId?: string, defaultCustomerId?: string): StockOutFormSchema {
  if (record) {
    return {
      type: record.type,
      productId: record.productId,
      quantity: record.quantity,
      customerId: record.customerId ?? undefined,
      customerName: record.customerName ?? "",
      deliveryStaffId: record.deliveryStaffId ?? undefined,
      destination: record.destination ?? "",
      note: record.note ?? "",
      status: record.status,
    };
  }
  return {
    ...stockOutDefaultValues,
    type,
    productId: defaultProductId ?? "",
    customerId: defaultCustomerId ?? undefined,
    destination: type === "transfer_out" ? "" : "",
  };
}

export function StockOutForm({ type: fixedType, record, defaultProductId, defaultCustomerId, onSuccess, onCancel, className, submitLabel }: StockOutFormProps) {
  const isEdit = Boolean(record?.id);
  const createStockOut = useCreateStockOut();
  const updateStockOut = useUpdateStockOut();
  const { data: products, isLoading: productsLoading } = useProductOptions();
  const { data: customers, isLoading: customersLoading } = useCustomerOptions();

  const form = useForm<StockOutFormSchema>({
    resolver: zodResolver(stockOutSchema),
    defaultValues: toFormValues(record, fixedType ?? "credit_sale", defaultProductId, defaultCustomerId),
    mode: "onTouched",
  });

  const currentType = useWatch({ control: form.control, name: "type" });
  const productId = useWatch({ control: form.control, name: "productId" });
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 0;
  const status = useWatch({ control: form.control, name: "status" });
  const customerId = useWatch({ control: form.control, name: "customerId" });

  React.useEffect(() => {
    if (record) form.reset(toFormValues(record, record.type, defaultProductId, defaultCustomerId));
  }, [record, form, defaultProductId, defaultCustomerId]);

  // When the customer changes, prefill the destination with their address (for deliveries).
  React.useEffect(() => {
    if (isEdit || !customerId) return;
    const customer = customers?.find((c) => c.id === customerId);
    const address = [customer?.address, customer?.city].filter(Boolean).join(", ");
    if (address && currentType === "delivery") form.setValue("destination", address, { shouldDirty: true });
  }, [customerId, customers, currentType, form, isEdit]);

  const selectedProduct = products?.find((product) => product.id === productId);
  const selectedCustomer = customers?.find((customer) => customer.id === customerId);
  const destination = useWatch({ control: form.control, name: "destination" });

  const onSubmit = async (values: StockOutFormSchema) => {
    const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);
    const payload = {
      ...values,
      customerName: clean(values.customerName),
      destination: clean(values.destination),
      note: clean(values.note),
      customerId: values.customerId || undefined,
      deliveryStaffId: values.deliveryStaffId || undefined,
    };
    const result = isEdit && record
      ? await updateStockOut.mutateAsync({ id: record.id, input: payload })
      : await createStockOut.mutateAsync(payload);
    onSuccess?.(result);
  };

  const submitting = createStockOut.isPending || updateStockOut.isPending;
  const showCustomer = currentType === "credit_sale" || currentType === "delivery";
  const showStaff = currentType === "delivery";
  const showDestination = currentType === "delivery" || currentType === "transfer_out";
  const isTransfer = currentType === "transfer_out";
  const insufficient = selectedProduct ? quantity > selectedProduct.quantity : false;

  const productOptions = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.quantity, product.unit)} on hand`,
    keywords: [product.category?.name ?? ""],
  }));

  const customerOptions = (customers ?? []).map((customer) => ({
    value: customer.id,
    label: customer.name,
    description: customer.type === "business" ? `Business · ${customer.city ?? ""}` : `Individual · ${customer.city ?? ""}`,
    keywords: [customer.email ?? "", customer.phone ?? ""],
  }));

  const meta = TYPE_META[currentType] ?? TYPE_META.credit_sale;
  const TypeIcon = meta.icon;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        {!fixedType && !isEdit && (
          <FormSection title="What is being issued?" description="This decides which fields are required below." icon={ArrowUpFromLine}>
            <RadioGroupField
              control={form.control}
              name="type"
              options={STOCK_OUT_TYPES.map((value) => ({ value, label: TYPE_META[value].label, description: TYPE_META[value].description }))}
              orientation="horizontal"
            />
          </FormSection>
        )}

        <FormSection title="Product & quantity" description={isEdit ? "Adjust the issued quantity or price." : "Choose the product and how many units leave stock."} icon={PackageCheck}>
          <FormRow cols={2}>
            <ComboboxField
              control={form.control}
              name="productId"
              label="Product"
              options={productOptions}
              placeholder={productsLoading ? "Loading products…" : "Search by name or SKU"}
              searchPlaceholder="Search products…"
              loading={productsLoading}
              disabled={isEdit}
              required
            />
            <NumberField
              control={form.control}
              name="quantity"
              label={`Quantity${selectedProduct ? ` (${selectedProduct.unit})` : ""}`}
              min={1}
              max={selectedProduct && !isEdit ? selectedProduct.quantity : undefined}
              required
              suffix={selectedProduct?.unit}
            />
            <div className="space-y-2">
              <span className="text-sm font-medium">Status</span>
              <RadioGroupField
                control={form.control}
                name="status"
                options={optionsFromLabels(MOVEMENT_STATUS_LABELS).filter((option) => option.value !== "cancelled" || isEdit)}
                orientation="horizontal"
                className="[&_label]:py-2 [&_label]:text-xs"
              />
              <p className="text-muted-foreground text-xs">
                {status === "pending" ? "Pending records do not deduct stock until completed." : "Completed records deduct stock immediately."}
              </p>
            </div>
          </FormRow>

          {selectedProduct && (
            <div className={cn("rounded-lg border px-3 py-2.5 text-sm", insufficient ? "border-destructive/40 bg-destructive/5" : "bg-muted/40")}>
              <p className="font-medium">
                {selectedProduct.name} · {formatQuantity(selectedProduct.quantity, selectedProduct.unit)} available
                {selectedProduct.quantity <= 0 && <span className="text-destructive"> · out of stock</span>}
              </p>
              <p className="text-muted-foreground">
                After issuing{status === "completed" ? "" : " (when completed)"}:{" "}
                <strong className={insufficient ? "text-destructive" : "text-foreground"}>
                  {formatQuantity(Math.max(0, selectedProduct.quantity - quantity), selectedProduct.unit)}
                </strong>
                {insufficient && <span className="text-destructive"> · exceeds available stock</span>}
              </p>
            </div>
          )}
        </FormSection>

        <FormSection title={showCustomer ? "Customer" : "Recipient"} description={meta.description} icon={TypeIcon}>
          {showCustomer ? (
            <FormRow cols={2}>
              <ComboboxField
                control={form.control}
                name="customerId"
                label="Customer"
                options={customerOptions}
                placeholder={customersLoading ? "Loading customers…" : "Search customers"}
                searchPlaceholder="Search customers…"
                loading={customersLoading}
                required
              />
              {selectedCustomer?.phone && (
                <div className="flex items-end">
                  <p className="text-muted-foreground text-xs">
                    {selectedCustomer.type === "business" ? "Business" : "Individual"} · {selectedCustomer.phone}
                    {selectedCustomer.outstandingBalance > 0 && <> · outstanding {formatCurrency(selectedCustomer.outstandingBalance)}</>}
                  </p>
                </div>
              )}
            </FormRow>
          ) : (
            <FormRow cols={2}>
              <TextField
                control={form.control}
                name="customerName"
                label={currentType === "sample" ? "Received by" : "Customer name"}
                placeholder={currentType === "sample" ? "Who received the sample?" : "Walk-in customer name (optional)"}
                required={currentType === "sample"}
              />
            </FormRow>
          )}
        </FormSection>

        {showStaff && (
          <FormSection title="Delivery staff" description="Assign a rider to deliver this order. A delivery will be created automatically." icon={Truck}>
            <DeliveryStaffField control={form.control} name="deliveryStaffId" required />
          </FormSection>
        )}

        {showDestination && (
          <FormSection
            title={isTransfer ? "Destination location" : "Delivery address"}
            description={isTransfer ? "Where the stock is being moved to." : "Where the goods should be delivered."}
            icon={MapPin}
          >
            <FormRow cols={2}>
              {isTransfer ? (
                <div className="space-y-2">
                  <span className="text-sm font-medium">
                    Destination <span className="text-destructive">*</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {STORAGE_LOCATIONS.map((location) => (
                      <button
                        key={location}
                        type="button"
                        aria-pressed={destination === location}
                        onClick={() => form.setValue("destination", location, { shouldValidate: true, shouldDirty: true })}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-xs transition-colors",
                          destination === location ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                        )}
                      >
                        {location}
                      </button>
                    ))}
                  </div>
                  {form.formState.errors.destination && <p className="text-destructive text-xs">{form.formState.errors.destination.message}</p>}
                </div>
              ) : (
                <TextField control={form.control} name="destination" label="Address" placeholder="Street, area, city" required className="sm:col-span-2" />
              )}
            </FormRow>
          </FormSection>
        )}

        <FormSection title="Notes" description="Anything worth recording about this issue." icon={StickyNote}>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Payment reference, condition, instructions…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Issue stock")}
        isSubmitting={submitting}
        submitDisabled={insufficient}
      />
    </form>
  );
}

/* Typed variants required by the feature tree. */
export function CustomerSaleForm(props: Omit<StockOutFormProps, "type">) {
  return <StockOutForm {...props} type="credit_sale" />;
}

export function CashSaleForm(props: Omit<StockOutFormProps, "type">) {
  return <StockOutForm {...props} type="cash_sale" />;
}

export function SampleForm(props: Omit<StockOutFormProps, "type">) {
  return <StockOutForm {...props} type="sample" />;
}

export function TransferOutForm(props: Omit<StockOutFormProps, "type">) {
  return <StockOutForm {...props} type="transfer_out" />;
}

export function DeliverySaleForm(props: Omit<StockOutFormProps, "type">) {
  return <StockOutForm {...props} type="delivery" />;
}

export { Building2 };
