"use client";

import { useApiQuery } from "@/hooks/use-api";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import * as React from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, Building2, PackageCheck, Truck, UserRound, Gift } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatCurrency, formatQuantity } from "@/lib/formatters";
import { STOCK_OUT_TYPES, STOCK_OUT_TYPE_LABELS, type StockOutType } from "@/lib/constants";
import type { StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import {
  stockOutDefaultValues,
  stockOutSchema,
  type StockOutFormSchema,
} from "@/features/stock-out/schemas/stock-out.schema";
import { useCreateStockOut, useUpdateStockOut } from "@/features/stock-out/hooks/use-stock-out";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useSalesOptions } from "@/features/sales/api";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
import { TransferDispatchForm } from "./warehouse-transfer-forms";
import { DeliveryStaffField } from "@/features/stock-out/components/delivery-staff-selector";
import {
  ComboboxField,
  FormActions,
  FormRow,
  NumberField,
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
      items: record.items?.length ? record.items.map(({ productId, quantity }) => ({ productId, quantity }))
        : [{ productId: record.productId, quantity: record.quantity }],
      customerId: record.customerId ?? undefined,
      customerName: record.customerName ?? "",
      deliveryStaffId: record.deliveryStaffId ?? undefined,
      destination: record.destination ?? "",
      note: record.note ?? "",
      status: "completed",
      sampleTakenBy: record.sampleTakenBy ?? "",
      samplePurpose: record.samplePurpose ?? "",
    };
  }
  return {
    ...stockOutDefaultValues,
    type,
    items: [{ productId: defaultProductId ?? "", quantity: 1 }],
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
  const { fields, append, remove, replace } = useFieldArray({ control: form.control, name: "items" });
  const items = useWatch({ control: form.control, name: "items" });
  React.useEffect(() => {
    if (!isEdit && currentType === "sample" && (items.length > 1 || items[0]?.bonusEnabled)) replace([{ productId: items[0].productId, quantity: items[0].quantity }]);
  }, [currentType, isEdit, items, replace]);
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

  const byId = new Map(products?.map(product => [product.id, product]));
  const selectedCustomer = customers?.find((customer) => customer.id === customerId);

  const onSubmit = (values: StockOutFormSchema) => {
    if (insufficient) return;
    if (values.invoiceOfficerId && (!values.deliveryStaffId || !values.invoiceNumber?.trim())) {
      form.setError("invoiceOfficerId", { message: "Select a driver and enter an invoice number for POD." });
      return;
    }
    if (!isEdit && ["credit_sale", "delivery", "cash_sale"].includes(values.type) && !values.salesId) {
      form.setError("salesId", { message: "Select who brought this order" }, { shouldFocus: true });
      return;
    }
    const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);
    const payload = {
      ...values,
      ...values.items[0],
      items: values.items.map(({ productId, quantity, bonusEnabled, bonusQuantity, bonusReason }) => ({ productId, quantity, bonusQuantity: showStaff && bonusEnabled ? bonusQuantity : undefined, bonusReason: showStaff && bonusEnabled ? bonusReason : undefined })),
      customerName: clean(values.customerName),
      destination: clean(values.destination),
      note: clean(values.note),
      customerId: values.customerId || undefined,
      deliveryStaffId: values.deliveryStaffId || undefined,
    };
    if (record) updateStockOut.mutate({ id: record.id, input: payload }, { onSuccess });
    else createStockOut.mutate(payload, { onSuccess });
  };

  const submitting = createStockOut.isPending || updateStockOut.isPending;
  const showCustomer = currentType === "credit_sale" || currentType === "delivery";
  const showStaff = !isEdit && (showCustomer || currentType === "cash_sale");
  const sales = useSalesOptions(showStaff);
  const officers = useApiQuery(["invoice-officers", "options"], async () =>
    unwrap(await apiClient.get<ApiResponse<{ officers: { id: string; fullName: string }[] }>>("/pod/officers", { params: { options: true } })), { enabled: showStaff });
  const showDestination = currentType === "delivery" || currentType === "transfer_out";
  const isTransfer = currentType === "transfer_out";
  const insufficient = !isEdit && items.some(({ productId, quantity, bonusQuantity }) =>
    productId && quantity + (showStaff ? bonusQuantity ?? 0 : 0) > (byId.get(productId)?.availableQuantity ?? 0)
  );
  const selectedIds = new Set(items.map(item => item.productId));

  const productOptions = (products ?? []).filter(({ status }) => status === "active").map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.availableQuantity ?? 0, product.unit)} available`,
    keywords: [product.category?.name ?? ""],
  }));

  const customerOptions = (customers ?? []).filter(({ status }) => status === "active").map((customer) => ({
    value: customer.id,
    label: customer.name,
    description: customer.type === "business" ? `Business · ${customer.city ?? ""}` : `Individual · ${customer.city ?? ""}`,
    keywords: [customer.email ?? "", customer.phone ?? ""],
  }));

  const summaryClass = "cursor-pointer py-1 text-sm font-medium text-primary";

  return (
    <div className={cn("mx-auto w-full max-w-xl space-y-5", className)}>
      {!fixedType && !isEdit && (
        <fieldset>
          <legend className="sr-only">What is being issued?</legend>
          <div className="bg-muted grid grid-cols-2 gap-1 rounded-xl p-1 sm:grid-cols-4">
            {STOCK_OUT_TYPES.filter((value) => value !== "delivery").map((value) => {
              const Icon = TYPE_META[value].icon;
              return (
                <label key={value} className="cursor-pointer">
                  <input type="radio" value={value} {...form.register("type")} className="peer sr-only" />
                  <span className="text-muted-foreground peer-checked:bg-background peer-checked:text-foreground peer-focus-visible:ring-ring flex h-full flex-col items-center gap-1 rounded-lg px-2 py-2.5 text-center text-xs font-medium peer-checked:shadow-sm peer-focus-visible:ring-2">
                    <Icon className="size-5" aria-hidden />
                    {TYPE_META[value].label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {currentType === "transfer_out" && !isEdit ? (
        <TransferDispatchForm defaultProductId={defaultProductId} onSuccess={onSuccess} onCancel={onCancel} />
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="space-y-5">
            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Issue details</h3>
            <div className={showStaff ? "grid items-start gap-4 sm:grid-cols-2" : "contents"}>
              {showCustomer && (
                <div className="space-y-1.5">
                  <ComboboxField
                    control={form.control}
                    name="customerId"
                    label="Customer"
                    options={customerOptions}
                    placeholder={customersLoading ? "Loading customers…" : "Search customers"}
                    searchPlaceholder="Search customers…"
                    loading={customersLoading}
                    disabled={isEdit}
                    required
                  />
                  {selectedCustomer?.phone && (
                    <p className="text-muted-foreground text-xs">
                      {selectedCustomer.type === "business" ? "Business" : "Individual"} · {selectedCustomer.phone}
                      {(selectedCustomer.outstandingBalance ?? 0) > 0 && (
                        <> · outstanding {formatCurrency(selectedCustomer.outstandingBalance ?? 0)}</>
                      )}
                    </p>
                  )}
                </div>
              )}

              {(currentType === "cash_sale" || currentType === "sample") && (
                <FormRow cols={2}>
                  <TextField
                    control={form.control}
                    name="customerName"
                    label={currentType === "sample" ? "Received by" : "Customer name"}
                    placeholder={currentType === "sample" ? "Who received the sample?" : "Walk-in customer name (optional)"}
                    required={currentType === "sample"}
                    className={currentType === "cash_sale" ? "sm:col-span-2" : undefined}
                  />
                  {currentType === "sample" && (
                    <>
                      <TextField control={form.control} name="sampleTakenBy" label="Issued by" required />
                      <TextField control={form.control} name="samplePurpose" label="Purpose" required />
                    </>
                  )}
                </FormRow>
              )}
              {showStaff && (
                <div className="space-y-1.5">
                  <ComboboxField
                    control={form.control}
                    name="salesId"
                    label="Sales"
                    placeholder={sales.isLoading ? "Loading Sales..." : "Select who brought the order"}
                    searchPlaceholder="Search Sales"
                    options={(sales.data ?? []).map(person => ({ value: person.id, label: person.name }))}
                    loading={sales.isLoading}
                    required
                  />
                  {sales.isError ? (
                    <button type="button" className="text-destructive text-xs underline" onClick={() => sales.refetch()}>Unable to load Sales. Retry</button>
                  ) : sales.data?.length === 0 && (
                    <p className="text-muted-foreground text-xs">Register an active person in Sales before issuing this order.</p>
                  )}
                </div>
              )}
            </div>

            </section>
            <section className="space-y-3 border-t pt-5">
              <h3 className="text-sm font-semibold">Products to issue</h3>
            {fields.map((field, index) => {
              const { productId, quantity, bonusQuantity, bonusEnabled: enabled } = items[index] ?? field;
              const bonusEnabled = showStaff && Boolean(enabled);
              const total = quantity + (showStaff ? bonusQuantity ?? 0 : 0);
              const selectedProduct = byId.get(productId);
              const available = selectedProduct?.availableQuantity ?? 0;
              const exceeded = total > available;
              return (
                <div key={field.id} className="space-y-3 rounded-lg border bg-card p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
                    <ComboboxField
                      control={form.control}
                      name={`items.${index}.productId` as const}
                      label="Product"
                      options={productOptions.filter(o => o.value === productId || !selectedIds.has(o.value))}
                      placeholder={productsLoading ? "Loading products…" : "Search by name or SKU"}
                      searchPlaceholder="Search products…"
                      loading={productsLoading}
                      disabled={isEdit}
                      required
                    />
                    <NumberField
                      control={form.control}
                      name={`items.${index}.quantity` as const}
                      label={showStaff ? "Sale quantity" : "Quantity"}
                      min={1}
                      max={selectedProduct && !isEdit ? available : undefined}
                      disabled={isEdit}
                      required
                      suffix={selectedProduct?.unit}
                    />
                  </div>
                  {showStaff && (
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={bonusEnabled} onChange={event => {
                          form.setValue(`items.${index}.bonusEnabled`, event.target.checked);
                          form.setValue(`items.${index}.bonusQuantity`, 0);
                          form.setValue(`items.${index}.bonusReason`, "");
                        }} />
                        Add Bonus
                      </label>
                      {bonusEnabled && (
                        <div className="grid gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-2">
                          <NumberField control={form.control} name={`items.${index}.bonusQuantity`} label="Bonus quantity (free)" min={0} max={Math.max(0, available - quantity)} />
                          <TextField control={form.control} name={`items.${index}.bonusReason`} label="Bonus reason" required={Boolean(bonusQuantity)} />
                          <p className="text-sm font-medium sm:col-span-2">{quantity} sale + {bonusQuantity ?? 0} bonus = {total} to issue</p>
                        </div>
                      )}
                    </div>
                  )}
                  {showStaff && fields.length > 1 && (
                    <button type="button" className="text-xs font-medium text-destructive" disabled={submitting}
                      aria-label={"Remove product " + (index + 1)} onClick={() => remove(index)}>
                      Remove
                    </button>
                  )}
                  {!isEdit && selectedProduct && (
                    <p className={cn("text-xs", exceeded ? "text-destructive" : "text-muted-foreground")}>
                      {formatQuantity(available, selectedProduct.unit)} available ·{" "}
                      {formatQuantity(Math.max(0, available - total), selectedProduct.unit)} left after issuing
                      {available <= 0 && " · out of stock"}
                      {exceeded && " · exceeds available stock"}
                    </p>
                  )}
                </div>
              );
            })}
            {showStaff && (
              <div className="flex items-center justify-between gap-2">
                <button type="button" disabled={submitting}
                  className="rounded-lg border px-3 py-2 text-sm font-medium text-primary hover:bg-muted"
                  onClick={() => append({ productId: "", quantity: 1 })}>
                  + Add Product
                </button>
                {items.length > 1 && (
                  <span className="text-xs text-muted-foreground" aria-live="polite">
                    {items.length} products · Total qty {items.reduce((sum, i) => sum + (i.quantity || 0) + (i.bonusQuantity || 0), 0)}
                  </span>
                )}
              </div>
            )}

            </section>
            {(showDestination || showStaff) && <h3 className="border-t pt-5 text-sm font-semibold">Delivery & invoice</h3>}
            {showStaff && (
              <TextField control={form.control} name="invoiceNumber" label="Invoice number (optional)" placeholder="Enter invoice number" maxLength={60} />
            )}
            {showDestination && (
              <TextField
                control={form.control}
                name="destination"
                label={isTransfer ? "Destination store" : "Delivery address"}
                placeholder={isTransfer ? undefined : "Street, area, city"}
                disabled={isTransfer && isEdit}
                required
              />
            )}

            {showStaff && (
              <DeliveryStaffField
                control={form.control}
                name="deliveryStaffId"
                label={currentType === "delivery" ? "Delivery rider" : "Delivery rider (optional)"}
                required={currentType === "delivery"}
              />
            )}

            {showStaff && (
              <ComboboxField control={form.control} name="invoiceOfficerId" label="Invoice Officer (optional)"
                options={(officers.data?.officers ?? []).map(person => ({ value: person.id, label: person.fullName }))}
                placeholder="Assign invoice signature collection" />
            )}
            <details open={Boolean(record?.note) || undefined} className="border-t pt-3">
              <summary className={summaryClass}>Add a note (optional)</summary>
              <div className="pt-2">
                <TextareaField control={form.control} name="note" label="Note" placeholder="Payment reference, condition, instructions…" rows={3} maxLength={500} />
              </div>
            </details>
          </div>

          <FormActions
            className="mt-6"
            onCancel={onCancel}
            submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Issue stock")}
            isSubmitting={submitting}
            submitDisabled={insufficient}
          />
        </form>
      )}
    </div>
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