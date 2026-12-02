"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Role } from "@/features/roles/types/role.types";
import { roleDefaultValues, roleSchema, type RoleFormSchema } from "@/features/roles/schemas/role.schema";
import { useCreateRole, useUpdateRole } from "@/features/roles/hooks/use-roles";
import { FormActions, FormRow, TextareaField, TextField } from "@/components/shared/form-fields";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";

export interface RoleFormProps {
  role?: Role | null;
  /** Hide the permission matrix (used in the quick dialog). */
  hidePermissions?: boolean;
  onSuccess?: (role: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

export function RoleForm({ role, hidePermissions = false, onSuccess, onCancel, className, submitLabel }: RoleFormProps) {
  const isEdit = Boolean(role?.id);
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();

  const form = useForm<RoleFormSchema>({
    resolver: zodResolver(roleSchema),
    defaultValues: role
      ? { name: role.name, description: role.description ?? "", permissions: role.permissions ?? [] }
      : roleDefaultValues,
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (role) form.reset({ name: role.name, description: role.description ?? "", permissions: role.permissions ?? [] });
  }, [role, form]);

  const onSubmit = async (values: RoleFormSchema) => {
    const payload = { ...values, description: values.description?.trim() || undefined, permissions: values.permissions ?? [] };
    const result = isEdit && role
      ? await updateRole.mutateAsync({ id: role.id, input: payload })
      : await createRole.mutateAsync(payload);
    onSuccess?.(result);
  };

  const submitting = createRole.isPending || updateRole.isPending;
  const selectedPermissions = useWatch({ control: form.control, name: "permissions" }) ?? [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-6">
        <FormRow cols={isEdit ? 1 : 2}>
          <TextField control={form.control} name="name" label="Role name" placeholder="e.g. Warehouse Supervisor" required autoFocus />
          {!isEdit && <div className="hidden sm:block" />}
        </FormRow>
        <TextareaField control={form.control} name="description" label="Description" placeholder="What is this role responsible for?" rows={2} maxLength={200} />

        {!hidePermissions && (
          <PermissionMatrix
            value={selectedPermissions}
            onChange={(permissions) => form.setValue("permissions", permissions, { shouldDirty: true, shouldValidate: true })}
            error={form.formState.errors.permissions?.message as string | undefined}
            disabled={role?.isSystem}
            disabledReason={role?.isSystem ? "System roles are managed by the application." : undefined}
          />
        )}
      </div>

      <FormActions
        className="mt-6"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Create role")}
        isSubmitting={submitting}
      />
    </form>
  );
}
