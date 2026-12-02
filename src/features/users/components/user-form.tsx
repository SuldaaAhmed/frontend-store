"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck, UserRound } from "lucide-react";

import { USER_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import type { User } from "@/features/users/types/user.types";
import {
  createUserSchema,
  updateUserSchema,
  userDefaultValues,
  type CreateUserFormSchema,
  type UpdateUserFormSchema,
} from "@/features/users/schemas/user.schema";
import { useCreateUser, useUpdateUser } from "@/features/users/hooks/use-users";
import { useRoleOptions } from "@/features/roles/hooks/use-roles";
import {
  FormActions,
  FormRow,
  FormSection,
  PasswordField,
  SelectField,
  TextField,
} from "@/components/shared/form-fields";

export interface UserFormProps {
  user?: User | null;
  onSuccess?: (user: unknown) => void;
  onCancel?: () => void;
  className?: string;
  submitLabel?: string;
}

type UserFormShape = CreateUserFormSchema;

function toFormValues(user: User | null | undefined): UserFormShape {
  if (!user) return userDefaultValues;
  return {
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    roleId: user.roleId,
    status: user.status,
    password: "",
  };
}

export function UserForm({ user, onSuccess, onCancel, className, submitLabel }: UserFormProps) {
  const isEdit = Boolean(user?.id);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const { data: roles, isLoading: rolesLoading } = useRoleOptions();

  const schema = isEdit ? updateUserSchema : createUserSchema;
  const form = useForm<UserFormShape>({
    resolver: zodResolver(schema as never) as never,
    defaultValues: toFormValues(user),
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (user) form.reset(toFormValues(user));
  }, [user, form]);

  const onSubmit = async (values: UserFormShape) => {
    const payload = {
      ...values,
      phone: values.phone?.trim() || undefined,
      // Only send a password on create, or when the admin typed a new one.
      password: values.password?.trim() ? values.password : undefined,
    };
    const result = isEdit && user
      ? await updateUser.mutateAsync({ id: user.id, input: payload as UpdateUserFormSchema })
      : await createUser.mutateAsync(payload as CreateUserFormSchema);
    onSuccess?.(result);
  };

  const submitting = createUser.isPending || updateUser.isPending;
  const roleOptions = (roles ?? []).map((role) => ({ value: role.id, label: role.name }));
  const selectedRoleId = useWatch({ control: form.control, name: "roleId" });
  const selectedRole = roles?.find((role) => role.id === selectedRoleId);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Account" description="The basics of who this person is." icon={UserRound}>
          <FormRow cols={2}>
            <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Hodan Yusuf" required autoFocus />
            <TextField control={form.control} name="email" label="Email address" placeholder="name@stockflow.io" type="email" required description={isEdit ? "Used to sign in" : "They will use this to sign in"} />
            <TextField control={form.control} name="phone" label="Phone" placeholder="+252 63 123 4567" />
            <SelectField control={form.control} name="status" label="Status" options={optionsFromLabels(USER_STATUS_LABELS)} required />
          </FormRow>
        </FormSection>

        <FormSection title="Role & access" description="What this user is allowed to do." icon={ShieldCheck}>
          <FormRow cols={1}>
            <SelectField
              control={form.control}
              name="roleId"
              label="Role"
              options={roleOptions}
              placeholder={rolesLoading ? "Loading roles…" : "Select a role"}
              disabled={rolesLoading}
              required
              description={selectedRole?.description ?? undefined}
            />
          </FormRow>
        </FormSection>

        <FormSection
          title={isEdit ? "Reset password" : "Temporary password"}
          description={isEdit ? "Leave blank to keep the current password." : "Share this with the user securely. They can change it later."}
          icon={KeyRound}
        >
          <FormRow cols={1}>
            <PasswordField
              control={form.control}
              name="password"
              label={isEdit ? "New password" : "Password"}
              autoComplete="new-password"
              required={!isEdit}
              description={isEdit ? "Minimum 8 characters with a letter and a number" : "Minimum 8 characters with a letter and a number"}
            />
          </FormRow>
        </FormSection>
      </div>

      <FormActions
        className="mt-8"
        onCancel={onCancel}
        submitLabel={submitLabel ?? (isEdit ? "Save changes" : "Create user")}
        isSubmitting={submitting}
      />
    </form>
  );
}
