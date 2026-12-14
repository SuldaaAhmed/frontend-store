"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormActions, TextareaField } from "@/components/shared/form-fields";
import { verificationSchema, type VerificationFormSchema } from "../schemas/verification.schema";
import { useCreateVerification } from "../hooks/use-verification";
import { VerificationItemsForm } from "./verification-items-form";

export interface VerificationFormProps {
  onSuccess?: (record: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

export function VerificationForm({ onSuccess, onCancel, className, submitLabel }: VerificationFormProps) {
  const create = useCreateVerification();
  const form = useForm<VerificationFormSchema>({
    resolver: zodResolver(verificationSchema),
    defaultValues: { items: [{ productId: "", note: "" }], note: "" },
  });
  return (
    <form className={className} onSubmit={form.handleSubmit(values => create.mutate(values, { onSuccess }))}>
      <div className="space-y-5">
        <VerificationItemsForm form={form} />
        <TextareaField control={form.control} name="note" label="Count notes" maxLength={500} />
        <FormActions submitLabel={submitLabel ?? "Save draft count"} onCancel={onCancel} isSubmitting={create.isPending} />
      </div>
    </form>
  );
}
