"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck, UserRound } from "lucide-react";

import { useAuth } from "@/providers/auth-provider";
import { useConfirm } from "@/hooks/use-confirm";
import { PERMISSIONS } from "@/lib/permissions";
import { PermissionDenied } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";
import type { User } from "@/features/users/types/user.types";
import {
  createUserSchema,
  updateUserSchema,
  userDefaultValues,
  type CreateUserFormSchema,
} from "@/features/users/schemas/user.schema";
import { useCreateUser, useResetUserPassword, useUpdateUser } from "@/features/users/hooks/use-users";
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
    username: user.username ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    roleId: user.roleId ?? "",
    status: user.status,
    password: "",
  };
}

export function UserForm({ user, onSuccess, onCancel, className, submitLabel }: UserFormProps) {
  const isEdit = Boolean(user?.id);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const resetPassword = useResetUserPassword();
  const { user: actor, hasPermission } = useAuth();
  const allowed = actor?.role?.name === "Super Admin" &&
    hasPermission(isEdit ? PERMISSIONS.USER_UPDATE : PERMISSIONS.USER_CREATE) &&
    (!user || (actor.id !== user.id && user.role?.name !== "Super Admin"));
  const { data: roles, isLoading: rolesLoading, error: rolesError, refetch } = useRoleOptions(allowed);
  const { confirm, dialog } = useConfirm();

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
    if (!allowed || rolesLoading || rolesError) return;
    const { name, username, email, roleId, password } = values;
    const profile = { name, username, email, roleId };
    try {
      if (!user) {
        onSuccess?.(await createUser.mutateAsync({ ...profile, password, status: "active" }));
        return;
      }

      const save = async () => {
        const result = await updateUser.mutateAsync({ id: user.id, input: profile });
        if (password) await resetPassword.mutateAsync({ id: user.id, newPassword: password });
        onSuccess?.(result);
      };

      if (password || roleId !== user.roleId) {
        await confirm({
          title: "Confirm account changes",
          description: "Existing sessions for this user will end.",
          confirmText: "Save changes",
          onConfirm: save,
        });
      } else {
        await save();
      }
    } catch {
      // The mutation hooks display the server error.
    }
  };

  const submitting = form.formState.isSubmitting || createUser.isPending || updateUser.isPending || resetPassword.isPending;
  const roleOptions = (roles ?? [])
    .filter((role) => role.name !== "Super Admin" && (role.status ?? "ACTIVE") === "ACTIVE" &&
      (isEdit || role.name === "Invoice Officer" || (role.isSystem && ["Admin", "Manager", "Storekeeper"].includes(role.name))))
    .map((role) => ({ value: role.id, label: role.name }));
  const selectedRoleId = useWatch({ control: form.control, name: "roleId" });
  const selectedRole = roles?.find((role) => role.id === selectedRoleId);

  if (!allowed) return <PermissionDenied />;
  if (rolesError) return <ErrorState error={rolesError} onRetry={() => void refetch()} />;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="space-y-8">
        <FormSection title="Account" description="The basics of who this person is." icon={UserRound}>
          <FormRow cols={2}>
            <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Hodan Yusuf" required autoFocus />
            <TextField control={form.control} name="username" label="Username" required />
            <TextField control={form.control} name="email" label="Email address" placeholder="name@stockflow.io" type="email" description={isEdit ? "Used to sign in" : "They will use this to sign in"} />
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
      {dialog}
    </form>
  );
}
