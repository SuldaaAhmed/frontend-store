"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, Link2, StickyNote } from "lucide-react";

import { VERIFICATION_TYPE_LABELS, type VerificationType } from "@/lib/constants";
import {
  verificationDefaultValues,
  verificationSchema,
  type VerificationFormSchema,
} from "@/features/verification/schemas/verification.schema";
import { useCreateVerification } from "@/features/verification/hooks/use-verification";
import { VerificationItemsForm } from "@/features/verification/components/verification-items-form";
import { FormActions, FormRow, FormSection, RadioGroupField, TextareaField, TextField } from "@/components/shared/form-fields";

export interface VerificationFormProps {
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const TYPE_OPTIONS = (Object.keys(VERIFICATION_TYPE_LABELS) as VerificationType[]).map((type) => ({
  value: type,
  label: VERIFICATION_TYPE_LABELS[type],
  description:
    type === "stock_in"
      ? "Check goods that were received"
      : type === "stock_out"
        ? "Check goods that were issued"
        : type === "delivery"
          ? "Check a delivery before dispatch"
          : type === "adjustment"
            ? "Check a stock correction"
            : "Check reserved stock",
}));

export function VerificationForm({ onSuccess, onCancel, className, submitLabel }: VerificationFormProps) {
  const createVerification = useCreateVerification();
  const form = useForm<VerificationFormSchema>({
    resolver: zodResolver(verificationSchema),
    defaultValues: verificationDefaultValues,
    mode: "onTouched",
  });

  const onSubmit = async (values: VerificationFormSchema) => {
    const payload = {
      ...values,
      relatedRecordId: values.relatedRecordId || undefined,
      relatedReference: values.relatedReference?.trim() || undefined,
      note: values.note?.trim() || undefined,
      items: values.items.map((item) => ({
        productName: item.productName.trim(),
        expectedQuantity: item.expectedQuantity,
        note: item.note?.trim() || undefined,
      })),
    };
    const result = await createVerification.mutateAsync(payload);
    form.reset(verificationDefaultValues);
    onSuccess?.(result);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="What are you verifying?" description="A reviewer will check the physical stock against the items you list." icon={ClipboardCheck}>
          <RadioGroupField control={form.control} name="type" options={TYPE_OPTIONS} orientation="horizontal" />
        </FormSection>

        <FormSection title="Related record" description="Optional — link this verification to the stock-in, stock-out or delivery it belongs to." icon={Link2}>
          <FormRow cols={2}>
            <TextField control={form.control} name="relatedReference" label="Reference" placeholder="e.g. SI-00123, SO-00456, DLV-007" />
            <TextField control={form.control} name="relatedRecordId" label="Record ID" placeholder="auto-filled from reference" className="hidden" />
          </FormRow>
        </FormSection>

        <VerificationItemsForm control={form.control} name="items" />
        {form.formState.errors.items && !Array.isArray(form.formState.errors.items) && (
          <p className="text-destructive -mt-4 text-xs font-medium">{form.formState.errors.items.message as string}</p>
        )}
        {Array.isArray(form.formState.errors.items) && form.formState.errors.items.length > 0 && (
          <p className="text-destructive -mt-4 text-xs font-medium">Check the highlighted items — product name and expected quantity are required.</p>
        )}

        <FormSection title="Notes" description="Anything the reviewer should know." icon={StickyNote}>
          <TextareaField control={form.control} name="note" label="Note" placeholder="Where the goods are, who to ask for, known discrepancies…" rows={3} maxLength={500} />
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? "Request verification"}
        isSubmitting={createVerification.isPending}
      />
    </form>
  );
}
