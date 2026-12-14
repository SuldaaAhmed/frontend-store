"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Package, StickyNote, User } from "lucide-react";

import { addDays } from "date-fns";

import { DEFAULT_RESERVATION_DAYS } from "@/lib/constants";
import { formatQuantity } from "@/lib/formatters";
import {
  reservationDefaultValues,
  reservationSchema,
  type ReservationFormSchema,
} from "@/features/reservations/schemas/reservation.schema";
import { useCreateReservation } from "@/features/reservations/hooks/use-reservations";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
import {
  ComboboxField,
  DateField,
  FormActions,
  FormRow,
  FormSection,
  NumberField,
  TextareaField,
} from "@/components/shared/form-fields";

export interface ReservationFormProps {
  defaultProductId?: string;
  defaultCustomerId?: string;
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

export function ReservationForm({ defaultProductId, defaultCustomerId, onSuccess, onCancel, className, submitLabel }: ReservationFormProps) {
  const createReservation = useCreateReservation();
  const { data: products, isLoading: productsLoading } = useProductOptions();
  const { data: customers, isLoading: customersLoading } = useCustomerOptions();

  const form = useForm<ReservationFormSchema>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      ...reservationDefaultValues,
      productId: defaultProductId ?? "",
      customerId: defaultCustomerId ?? "",
      expiresAt: addDays(new Date(), DEFAULT_RESERVATION_DAYS),
    },
    mode: "onTouched",
  });

  const productId = useWatch({ control: form.control, name: "productId" });
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 0;
  const selectedProduct = products?.find((product) => product.id === productId);

  const onSubmit = async (values: ReservationFormSchema) => {
    const result = await createReservation.mutateAsync({
      productId: values.productId,
      customerId: values.customerId,
      quantity: values.quantity,
      expiresAt: values.expiresAt.toISOString(),
      note: values.note?.trim() || undefined,
    });
    form.reset({ ...reservationDefaultValues, expiresAt: addDays(new Date(), DEFAULT_RESERVATION_DAYS) });
    onSuccess?.(result);
  };

  const productOptions = (products ?? []).map((product) => ({
    value: product.id,
    label: product.name,
    description: `${formatQuantity(product.availableQuantity ?? 0, product.unit)} available`,
    keywords: [product.category?.name ?? ""],
  }));
  const customerOptions = (customers ?? []).map((customer) => ({
    value: customer.id,
    label: customer.name,
    description: customer.type === "business" ? `Business · ${customer.city ?? ""}` : `Individual · ${customer.city ?? ""}`,
    keywords: [customer.email ?? "", customer.phone ?? ""],
  }));

  const insufficient = selectedProduct ? quantity > (selectedProduct.availableQuantity ?? 0) : false;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Product" description="Which product is being reserved and how many units." icon={Package}>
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
              label={`Quantity${selectedProduct ? ` (${selectedProduct.unit})` : ""}`}
              min={1}
              max={selectedProduct?.availableQuantity}
              required
              suffix={selectedProduct?.unit}
            />
          </FormRow>
          {selectedProduct && (
            <p className={insufficient ? "text-destructive text-sm" : "text-muted-foreground text-sm"}>
              {formatQuantity((selectedProduct.availableQuantity ?? 0), selectedProduct.unit)} available · after reservation{" "}
              <strong className={insufficient ? "text-destructive" : "text-foreground"}>{formatQuantity(Math.max(0, (selectedProduct.availableQuantity ?? 0) - quantity), selectedProduct.unit)}</strong>
              {insufficient && " · exceeds available stock"}
            </p>
          )}
        </FormSection>

        <FormSection title="Customer" description="Who the stock is held for." icon={User}>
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

        <FormSection title="Duration" description="Reservations lapse automatically after the expiry date." icon={CalendarClock}>
          <FormRow cols={2}>
            <DateField
              control={form.control}
              name="expiresAt"
              label="Expires on"
              required
              disabledDays={[{ before: new Date() }]}
              description={`Defaults to ${DEFAULT_RESERVATION_DAYS} days from today`}
            />
          </FormRow>
        </FormSection>

        <FormSection title="Notes" description="Optional details for the team." icon={StickyNote}>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Pickup instructions, deposit paid, sales rep…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? "Create reservation"}
        isSubmitting={createReservation.isPending}
        submitDisabled={insufficient}
      />
    </form>
  );
}
