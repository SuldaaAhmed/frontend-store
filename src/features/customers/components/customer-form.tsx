"use client";

import * as React from "react";
import Link from "next/link";
import { useApiQuery } from "@/hooks/use-api";
import { useDebounce } from "@/hooks/use-debounce";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Contact, MapPin, StickyNote, User } from "lucide-react";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import type { Customer } from "@/features/customers/types/customer.types";
import {
  customerDefaultValues,
  customerSchema,
  type CustomerFormSchema,
} from "@/features/customers/schemas/customer.schema";
import { useCreateCustomer, useUpdateCustomer } from "@/features/customers/hooks/use-customers";
import { getErrorMessage, getFieldErrors } from "@/types/api.types";
import {
  FormActions,
  FormRow,
  FormSection,
  RadioGroupField,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/shared/form-fields";

export interface CustomerFormProps {
  customer?: Customer | null;
  onSuccess?: (customer: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const CUSTOMER_TYPE_OPTIONS = [
  { value: "individual", label: "Individual", description: "A single person buying for themselves" },
  { value: "business", label: "Business", description: "A company, shop or organisation" },
];

function toFormValues(customer: Customer | null | undefined): CustomerFormSchema {
  if (!customer) return customerDefaultValues;
  return {
    name: customer.name,
    type: customer.type,
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    address: customer.address ?? "",
    city: customer.city ?? "",
    status: customer.status,
    notes: customer.notes ?? "",
  };
}

export function CustomerForm({ customer, onSuccess, onCancel, className, submitLabel }: CustomerFormProps) {
  const isEdit = Boolean(customer?.id);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  const form = useForm<CustomerFormSchema>({
    resolver: zodResolver(customerSchema),
    defaultValues: toFormValues(customer),
    mode: "onTouched",
  });

  const watchedType = useWatch({ control: form.control, name: "type" });
  const watchedName = useWatch({ control: form.control, name: "name" }) ?? "";
  const debouncedName = useDebounce(watchedName.trim());
  const similar = useApiQuery(
    ["customers", "similar", debouncedName],
    async () => unwrap(await apiClient.get<ApiResponse<{
      id: string; fullName: string; phone: string | null; status: string;
    }[]>>("/customers/similar", { params: { name: debouncedName } })),
    { enabled: !isEdit && debouncedName.length >= 3, staleTime: 0 },
  );

  React.useEffect(() => {
    if (customer) form.reset(toFormValues(customer));
  }, [customer, form]);

  const onSubmit = async (values: CustomerFormSchema) => {
    const clean = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);
    const payload = {
      ...values,
      email: clean(values.email),
      phone: values.phone.trim(),
      address: clean(values.address),
      city: clean(values.city),
      notes: clean(values.notes),
    };
    let result: unknown;
    try {
      result = isEdit && customer
        ? await updateCustomer.mutateAsync({ id: customer.id, input: payload })
        : await createCustomer.mutateAsync(payload);
    } catch (error) {
      if (!isEdit) {
        const { phone, email } = getFieldErrors(error);
        if (phone) form.setError("phone", { type: "server", message: phone });
        if (email) form.setError("email", { type: "server", message: email });
        if (!phone && !email) {
          form.setError("root.server", { message: getErrorMessage(error, "Failed to create customer.") });
        }
      }
      return;
    }
    onSuccess?.(result);
  };

  const submitting = form.formState.isSubmitting || createCustomer.isPending || updateCustomer.isPending;
  const submitError = form.formState.errors.root?.server?.message;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection
          title="Customer type"
          description="Business customers can have billing contacts and larger orders."
          icon={watchedType === "business" ? Building2 : User}
        >
          <RadioGroupField control={form.control} name="type" options={CUSTOMER_TYPE_OPTIONS} orientation="horizontal" />
        </FormSection>

        <FormSection title="Contact details" description="How you reach this customer." icon={Contact}>
          <FormRow cols={2}>
            <TextField
              control={form.control}
              name="name"
              label={watchedType === "business" ? "Business name" : "Full name"}
              placeholder={watchedType === "business" ? "e.g. Hargeisa Wholesale Ltd" : "e.g. Amina Hassan"}
              required
              autoFocus
            />
            <TextField control={form.control} name="phone" label="Phone" placeholder="+252 63 123 4567" required />
            <TextField control={form.control} name="email" label="Email" placeholder="name@example.com" type="email" />
            <SelectField control={form.control} name="status" label="Status" options={optionsFromLabels(ENTITY_STATUS_LABELS)} required />
          </FormRow>
          {!isEdit && debouncedName.length >= 3 && debouncedName === watchedName.trim() && (
            <div aria-live="polite" className="text-sm">
              {similar.isLoading && <p className="text-muted-foreground">Checking existing customers…</p>}
              {similar.error && (
                <p role="alert">Unable to check similar customers. <button type="button" className="underline" onClick={() => similar.refetch()}>Retry</button></p>
              )}
              {!!similar.data?.length && (
                <div className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                  <p className="font-medium">Customers with similar names already exist.</p>
                  <p>Check the name and phone before creating another customer.</p>
                  <ul className="divide-y">
                    {similar.data.map(match => (
                      <li key={match.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <span><strong>{match.fullName}</strong> · {match.phone || "No phone"}{match.status === "INACTIVE" && " · Inactive"}</span>
                        <PermissionGuard permission={PERMISSIONS.CUSTOMER_VIEW}>
                          <Link className="font-medium text-primary underline" href={`/customers/${match.id}`} target="_blank" rel="noopener noreferrer">View Customer</Link>
                        </PermissionGuard>
                      </li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">You can continue if this is a different customer.</p>
                </div>
              )}
            </div>
          )}
        </FormSection>

        <FormSection title="Address" description="Used for deliveries and invoices." icon={MapPin}>
          <FormRow cols={2}>
            <TextField control={form.control} name="address" label="Street address" placeholder="Street, building, area" className="sm:col-span-2" />
            <TextField control={form.control} name="city" label="City" placeholder="e.g. Hargeisa" />
          </FormRow>
        </FormSection>

        <FormSection title="Notes" description="Internal notes about this customer." icon={StickyNote}>
          <TextareaField control={form.control} name="notes" label="Notes" placeholder="Payment terms, preferences, delivery instructions…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      {submitError && <p role="alert" className="mt-6 text-sm text-destructive">{submitError}</p>}
      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Create customer")}
        isSubmitting={submitting}
      />
    </form>
  );
}
