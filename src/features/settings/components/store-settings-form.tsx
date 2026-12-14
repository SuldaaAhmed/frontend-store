"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Globe, Clock, Store, TriangleAlert } from "lucide-react";

import { TIMEZONES, type StoreSettings } from "@/features/settings/types/settings.types";
import { storeSettingsSchema, type StoreSettingsFormSchema } from "@/features/settings/schemas/settings.schema";
import { useStoreSettings, useUpdateStoreSettings } from "@/features/settings/hooks/use-settings";
import {
  FormActions,
  FormRow,
  FormSection,
  NumberField,
  SelectField,
  TextField,
} from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoader } from "@/components/shared/page-loader";


/** Fields excluded from the form (server-managed or not editable). */
type EditableStoreSettings = StoreSettingsFormSchema;

function toFormValues(settings: StoreSettings): EditableStoreSettings {
  return {
    storeName: settings.storeName,
    tagline: settings.tagline ?? "",
    address: settings.address ?? "",
    phone: settings.phone ?? "",
    email: settings.email ?? "",
    website: settings.website ?? "",
    timezone: settings.timezone ?? "Africa/Nairobi",
    lowStockThreshold: settings.lowStockThreshold,
    receiptFooter: settings.receiptFooter ?? "",
    openingTime: settings.openingTime ?? "",
    closingTime: settings.closingTime ?? "",
  };
}

export interface StoreSettingsFormProps {
  className?: string;
}

/** Store identity, locale, alerts and receipt settings. */
export function StoreSettingsForm({ className }: StoreSettingsFormProps) {
  const { data: settings, isLoading, error, refetch } = useStoreSettings();
  const updateStore = useUpdateStoreSettings();

  const form = useForm<EditableStoreSettings>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: toFormValues({ storeName: "", email: "", currency: "KES", timezone: "Africa/Nairobi", lowStockThreshold: 5 } as StoreSettings),
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (settings) form.reset(toFormValues(settings));
  }, [settings, form]);

  const onSubmit = async (values: EditableStoreSettings) => {
    const clean = (value: string | undefined) => (value?.trim() ?? "");
    await updateStore.mutateAsync({
      ...values,
      tagline: clean(values.tagline),
      address: clean(values.address),
      phone: clean(values.phone),
      website: clean(values.website),
      receiptFooter: clean(values.receiptFooter),
      openingTime: clean(values.openingTime),
      closingTime: clean(values.closingTime),
    });
  };

  if (isLoading) return <PageLoader label="Loading settings…" />;
  if (error || !settings) return <ErrorState error={error} title="Could not load store settings" onRetry={() => void refetch()} />;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Store identity" description="Shown on receipts, reports and the sign-in page." icon={Store}>
          <FormRow cols={2}>
            <TextField control={form.control} name="storeName" label="Store name" required />
            <TextField control={form.control} name="tagline" label="Tagline" />
            <TextField control={form.control} name="email" label="Contact email" type="email" />
            <TextField control={form.control} name="phone" label="Phone" />
            <TextField control={form.control} name="website" label="Website" placeholder="https://…" />
            <TextField control={form.control} name="address" label="Address" />
          </FormRow>
        </FormSection>

        <FormSection title="Locale" description="Store currency and local timezone." icon={Globe}>
          <FormRow cols={2}>
            <p className="text-sm">Currency <strong>KES (Kenyan shilling)</strong></p>
            <SelectField
              control={form.control}
              name="timezone"
              label="Timezone"
              options={TIMEZONES.map((timezone) => ({ value: timezone, label: timezone.replace(/_/g, " ") }))}
              required
            />
          </FormRow>
        </FormSection>

        <FormSection title="Low-stock alerts" description="Set the default for new products. Manage personal alerts in Notifications." icon={TriangleAlert}>
          <div className="space-y-4">
            <FormRow cols={2}>
              <NumberField control={form.control} name="lowStockThreshold" label="Default threshold (units)" min={0} required description="Applied to new products as their minimum stock level" />
            </FormRow>
          </div>
        </FormSection>

        <FormSection title="Receipts & hours" description="Store hours and receipt footer." icon={Clock}>
          <FormRow cols={3}>
            <TextField control={form.control} name="openingTime" label="Opening time" type="time" />
            <TextField control={form.control} name="closingTime" label="Closing time" type="time" />
            <TextField control={form.control} name="receiptFooter" label="Receipt footer" placeholder="Thank you for shopping with us!" className="sm:col-span-3" />
          </FormRow>
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        submitLabel="Save settings"
        isSubmitting={updateStore.isPending}
        submitDisabled={!form.formState.isDirty}
        extra={
          <Button variant="ghost" size="sm" type="button" onClick={() => form.reset(toFormValues(settings!))} disabled={!form.formState.isDirty || updateStore.isPending}>
            Discard changes
          </Button>
        }
      />
    </form>
  );
}
