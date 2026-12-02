"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ENTITY_STATUS_LABELS, VEHICLE_TYPE_LABELS, optionsFromLabels } from "@/lib/constants";
import { VEHICLE_TYPES, deliveryStaffDefaultValues, deliveryStaffSchema, type DeliveryStaffFormSchema } from "@/features/deliveries/schemas/delivery.schema";
import type { DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import { useCreateDeliveryStaff, useUpdateDeliveryStaff } from "@/features/deliveries/hooks/use-deliveries";
import { FormActions, FormRow, SelectField, TextField } from "@/components/shared/form-fields";

export interface DeliveryStaffFormProps {
  staff?: DeliveryStaff | null;
  onSuccess?: (staff: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

const VEHICLE_OPTIONS = [{ value: "", label: "No vehicle" }, ...VEHICLE_TYPES.map((type) => ({ value: type, label: VEHICLE_TYPE_LABELS[type] ?? type }))];

function toFormValues(staff: DeliveryStaff | null | undefined): DeliveryStaffFormSchema {
  if (!staff) return deliveryStaffDefaultValues;
  return {
    name: staff.name,
    phone: staff.phone,
    email: staff.email ?? "",
    vehicleType: (staff.vehicleType as DeliveryStaffFormSchema["vehicleType"]) ?? undefined,
    vehiclePlate: staff.vehiclePlate ?? "",
    status: staff.status,
  };
}

export function DeliveryStaffForm({ staff, onSuccess, onCancel, className, submitLabel }: DeliveryStaffFormProps) {
  const isEdit = Boolean(staff?.id);
  const createStaff = useCreateDeliveryStaff();
  const updateStaff = useUpdateDeliveryStaff();

  const form = useForm<DeliveryStaffFormSchema>({
    resolver: zodResolver(deliveryStaffSchema),
    defaultValues: toFormValues(staff),
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (staff) form.reset(toFormValues(staff));
  }, [staff, form]);

  const onSubmit = async (values: DeliveryStaffFormSchema) => {
    const payload = {
      ...values,
      email: values.email?.trim() || undefined,
      vehiclePlate: values.vehiclePlate?.trim() || undefined,
      vehicleType: values.vehicleType || undefined,
    };
    const result = isEdit && staff
      ? await updateStaff.mutateAsync({ id: staff.id, input: payload })
      : await createStaff.mutateAsync(payload);
    onSuccess?.(result);
  };

  const submitting = createStaff.isPending || updateStaff.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-5">
        <FormRow cols={2}>
          <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Maxamed Cabdi" required autoFocus />
          <TextField control={form.control} name="phone" label="Phone" placeholder="+252 63 123 4567" required />
          <TextField control={form.control} name="email" label="Email" placeholder="optional@stockflow.io" type="email" />
          <SelectField control={form.control} name="status" label="Status" options={optionsFromLabels(ENTITY_STATUS_LABELS)} required />
        </FormRow>

        <FormRow cols={2}>
          <SelectField control={form.control} name="vehicleType" label="Vehicle type" options={VEHICLE_OPTIONS} emptyValue="" placeholder="Select a vehicle" />
          <TextField control={form.control} name="vehiclePlate" label="Vehicle plate" placeholder="e.g. 44 SOM 12" maxLength={20} />
        </FormRow>
      </div>

      <FormActions
        className="mt-6"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Add staff member")}
        isSubmitting={submitting}
      />
    </form>
  );
}
