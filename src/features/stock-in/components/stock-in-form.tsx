"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownToLine, Building2, MapPin, PackageOpen, Receipt, StickyNote, Truck } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatQuantity } from "@/lib/formatters";
import { MOVEMENT_STATUS_LABELS, STORAGE_LOCATIONS, STOCK_IN_TYPES, STOCK_IN_TYPE_LABELS, optionsFromLabels, type StockInType } from "@/lib/constants";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import {
  stockInDefaultValues,
  stockInSchema,
  type StockInFormSchema,
} from "@/features/stock-in/schemas/stock-in.schema";
import { useCreateStockIn, useUpdateStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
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

export interface StockInFormProps {
  /** Lock the form to a specific stock-in type (hides the type selector). */
  type?: StockInType;
  record?: StockInRecord | null;
  /** Pre-selected product (e.g. arriving from the inventory page). */
  defaultProductId?: string;
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const TYPE_OPTIONS: { value: StockInType; label: string; description: string }[] = [
  { value: "purchase", label: STOCK_IN_TYPE_LABELS.purchase, description: "Goods bought from a supplier" },
  { value: "opening_balance", label: STOCK_IN_TYPE_LABELS.opening_balance, description: "Initial stock when onboarding" },
  { value: "customer_return", label: STOCK_IN_TYPE_LABELS.customer_return, description: "Goods returned by a customer" },
  { value: "transfer_in", label: STOCK_IN_TYPE_LABELS.transfer_in, description: "Moved in from another location" },
];

function toFormValues(record: StockInRecord | null | undefined, type: StockInType, defaultProductId?: string): StockInFormSchema {
  if (record) {
    return {
      type: record.type,
      productId: record.productId,
      quantity: record.quantity,
      supplierName: record.supplierName ?? "",
      customerId: record.customerId ?? undefined,
      sourceLocation: record.sourceLocation ?? "",
      destinationLocation: record.destinationLocation ?? "",
      invoiceNumber: record.invoiceNumber ?? "",
      note: record.note ?? "",
      status: record.status,
    };
  }
  return { ...stockInDefaultValues, type, productId: defaultProductId ?? "" };
}

export function StockInForm({ type: fixedType, record, defaultProductId, onSuccess, onCancel, className, submitLabel }: StockInFormProps) {
  const isEdit = Boolean(record?.id);
  const createStockIn = useCreateStockIn();
  const updateStockIn = useUpdateStockIn();
  const { data: products, isLoading: productsLoading } = useProductOptions();
  const { data: customers, isLoading: customersLoading } = useCustomerOptions();

  const form = useForm<StockInFormSchema>({
    resolver: zodResolver(stockInSchema),
    defaultValues: toFormValues(record, fixedType ?? "purchase", defaultProductId),
    mode: "onTouched",
  });

  const currentType = useWatch({ control: form.control, name: "type" });
  const productId = useWatch({ control: form.control, name: "productId" });
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 0;
  const status = useWatch({ control: form.control, name: "status" });
  const destinationLocation = useWatch({ control: form.control, name: "destinationLocation" });

  React.useEffect(() => {
    if (record) form.reset(toFormValues(record, record.type, defaultProductId));
  }, [record, form, defaultProductId]);

  const selectedProduct = products?.find((product) => product.id === productId);

  const onSubmit = async (values: StockInFormSchema) => {
    const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);
    const payload = {
      ...values,
      supplierName: clean(values.supplierName),
      sourceLocation: clean(values.sourceLocation),
      destinationLocation: clean(values.destinationLocation),
      invoiceNumber: clean(values.invoiceNumber),
      note: clean(values.note),
      customerId: values.customerId || undefined,
    };
    const result = isEdit && record
      ? await updateStockIn.mutateAsync({ id: record.id, input: payload })
      : await createStockIn.mutateAsync(payload);
    onSuccess?.(result);
  };

  const submitting = createStockIn.isPending || updateStockIn.isPending;
  const showSupplier = currentType === "purchase";
  const showCustomer = currentType === "customer_return";
  const showSource = currentType === "transfer_in";
  const showInvoice = currentType === "purchase" || currentType === "opening_balance";
  const showDestination = currentType !== "transfer_in";

  const productOptions = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.quantity, product.unit)} on hand · ${product.category?.name ?? ""}`.trim(),
    keywords: [product.category?.name ?? ""],
  }));

  const customerOptions = (customers ?? []).map((customer) => ({
    value: customer.id,
    label: customer.name,
    description: customer.type === "business" ? "Business" : "Individual",
    keywords: [customer.email ?? "", customer.phone ?? ""],
  }));

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        {!fixedType && !isEdit && (
          <FormSection title="What is being received?" description="This decides which fields are required below." icon={ArrowDownToLine}>
            <RadioGroupField
              control={form.control}
              name="type"
              options={TYPE_OPTIONS.filter((option) => STOCK_IN_TYPES.includes(option.value))}
              orientation="horizontal"
            />
          </FormSection>
        )}

        <FormSection
          title="Product & quantity"
          description={isEdit ? "Adjust the received quantity or cost." : "Choose the product and how many units arrived."}
          icon={PackageOpen}
        >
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
              required
              suffix={selectedProduct?.unit}
            />
            <SelectFieldWrapper
              label="Status"
              hint={status === "pending" ? "Pending records do not change stock until completed." : "Completed records update stock immediately."}
            >
              <RadioGroupField
                control={form.control}
                name="status"
                options={optionsFromLabels(MOVEMENT_STATUS_LABELS).filter((option) => option.value !== "cancelled" || isEdit)}
                orientation="horizontal"
                className="[&_label]:py-2 [&_label]:text-xs"
              />
            </SelectFieldWrapper>
          </FormRow>

          {selectedProduct && (
            <div className="bg-muted/40 flex flex-col gap-0.5 rounded-lg border px-3 py-2.5 text-sm">
              <p className="font-medium">
                {selectedProduct.name} · currently {formatQuantity(selectedProduct.quantity, selectedProduct.unit)} on hand
              </p>
              <p className="text-muted-foreground">
                After this receipt: <strong className="text-foreground">{formatQuantity(selectedProduct.quantity + (status === "completed" ? quantity : 0), selectedProduct.unit)}</strong>
              </p>
            </div>
          )}
        </FormSection>

        {showSupplier && (
          <FormSection title="Supplier" description="Who supplied these goods." icon={Building2}>
            <FormRow cols={2}>
              <TextField control={form.control} name="supplierName" label="Supplier name" placeholder="e.g. East Africa Foods" required />
              {showInvoice && <TextField control={form.control} name="invoiceNumber" label="Invoice number" placeholder="e.g. INV-000123" />}
            </FormRow>
          </FormSection>
        )}

        {showCustomer && (
          <FormSection title="Customer" description="The customer returning the goods." icon={Building2}>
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
            </FormRow>
          </FormSection>
        )}

        {showInvoice && !showSupplier && (
          <FormSection title="Reference" description="Optional reference document." icon={Receipt}>
            <FormRow cols={2}>
              <TextField control={form.control} name="invoiceNumber" label="Invoice / reference number" />
            </FormRow>
          </FormSection>
        )}

        <FormSection title="Location" description={showSource ? "Where the goods came from and where they are now." : "Where the goods are stored."} icon={showSource ? Truck : MapPin}>
          <FormRow cols={2}>
            {showSource && <TextField control={form.control} name="sourceLocation" label="Source location" placeholder="e.g. Branch warehouse" required />}
            {showDestination && (
              <SelectFieldWrapper label="Destination location" hint="Defaults to Main Warehouse">
                <LocationSelect value={destinationLocation} onChange={(value) => form.setValue("destinationLocation", value, { shouldDirty: true })} />
              </SelectFieldWrapper>
            )}
          </FormRow>
        </FormSection>

        <FormSection title="Notes" description="Anything worth recording about this receipt." icon={StickyNote}>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Condition of goods, delivery driver, discrepancies…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Record stock in")}
        isSubmitting={submitting}
      />
    </form>
  );
}

/* Small layout helpers local to this form. */
function SelectFieldWrapper({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  );
}

function LocationSelect({ value, onChange }: { value?: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {STORAGE_LOCATIONS.map((location) => (
        <button
          key={location}
          type="button"
          onClick={() => onChange(location)}
          aria-pressed={value === location}
          className={cn(
            "rounded-md border px-2.5 py-1 text-xs transition-colors",
            value === location ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          {location}
        </button>
      ))}
    </div>
  );
}

/* Typed variants required by the feature tree. */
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
