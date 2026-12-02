"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import type { ProfileSettings } from "@/features/settings/types/settings.types";
import {
  changePasswordSchema,
  profileSettingsSchema,
  type ChangePasswordFormSchema,
  type ProfileSettingsFormSchema,
} from "@/features/settings/schemas/settings.schema";
import { useChangePassword, useProfileSettings, useUpdateProfile } from "@/features/settings/hooks/use-settings";
import { useAuth } from "@/providers/auth-provider";
import { UserAvatar } from "@/features/users/components/user-table";
import {
  FormActions,
  FormRow,
  FormSection,
  PasswordField,
  TextField,
} from "@/components/shared/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList } from "@/components/shared/detail-list";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

/** Edit the signed-in user's own profile (name, email, phone). */
export function ProfileSettingsForm() {
  const { data: profile, isLoading, error, refetch } = useProfileSettings();
  const updateProfile = useUpdateProfile();
  const { updateUser } = useAuth();

  const form = useForm<ProfileSettingsFormSchema>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: { name: "", email: "", phone: "" },
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (profile) form.reset({ name: profile.name, email: profile.email, phone: profile.phone ?? "" });
  }, [profile, form]);

  const onSubmit = async (values: ProfileSettingsFormSchema) => {
    const updated = (await updateProfile.mutateAsync({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone?.trim() || undefined,
    })) as ProfileSettings | null;
    // Keep the session in sync so the sidebar shows the new name immediately.
    if (updated) {
      const stored = typeof window !== "undefined" ? window.localStorage.getItem("stockflow_user") : null;
      if (stored) {
        try {
          const current = JSON.parse(stored) as Record<string, unknown>;
          updateUser({ ...current, name: updated.name, email: updated.email, phone: updated.phone ?? null } as never);
        } catch {
          /* ignore malformed storage */
        }
      }
    }
  };

  if (isLoading) return <PageLoader label="Loading profile…" />;
  if (error || !profile) return <ErrorState error={error} title="Could not load your profile" onRetry={() => void refetch()} />;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="text-muted-foreground size-4" />
            Your account
          </CardTitle>
          <CardDescription>
            <StatusBadge status="active" label={profile.role} />
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 text-center">
          <UserAvatar user={{ name: profile.name, avatarUrl: profile.avatarUrl }} className="size-20" />
          <div>
            <p className="font-semibold">{profile.name}</p>
            <p className="text-muted-foreground text-xs">{profile.email}</p>
          </div>
          <DetailList
            columns={1}
            bordered
            className="w-full"
            items={[
              { label: "Role", value: <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5" />{profile.role}</span> },
              { label: "Member since", value: formatDate(profile.createdAt) },
              { label: "Last sign-in", value: profile.lastLoginAt ? formatDate(profile.lastLoginAt) : "—" },
            ]}
          />
        </CardContent>
      </Card>

      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>This information is visible to other team members.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FormSection title="Contact details" icon={UserRound}>
                <FormRow cols={2}>
                  <TextField control={form.control} name="name" label="Full name" required />
                  <TextField control={form.control} name="email" label="Email address" type="email" required description={<>Used to sign in · <Mail className="inline size-3" /></>} />
                  <TextField control={form.control} name="phone" label="Phone" description={<>Optional · <Phone className="inline size-3" /></>} />
                </FormRow>
              </FormSection>
              <FormActions className="mt-6" submitLabel="Save profile" isSubmitting={updateProfile.isPending} submitDisabled={!form.formState.isDirty} />
            </form>
          </CardContent>
        </Card>

        <ChangePasswordCard />
      </div>
    </div>
  );
}

/** Stand-alone change-password form. */
export function ChangePasswordCard({ className }: { className?: string }) {
  const changePassword = useChangePassword();
  const form = useForm<ChangePasswordFormSchema>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: ChangePasswordFormSchema) => {
    await changePassword.mutateAsync(values);
    form.reset();
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="text-muted-foreground size-4" />
          Change password
        </CardTitle>
        <CardDescription>Choose a password with at least 8 characters, including a letter and a number.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FormRow cols={1}>
            <PasswordField control={form.control} name="currentPassword" label="Current password" autoComplete="current-password" required />
            <PasswordField control={form.control} name="newPassword" label="New password" autoComplete="new-password" required />
            <PasswordField control={form.control} name="confirmPassword" label="Confirm new password" autoComplete="new-password" required />
          </FormRow>
          <FormActions
            className="mt-6"
            submitLabel="Update password"
            isSubmitting={changePassword.isPending}
            submitDisabled={!form.formState.isDirty}
          />
        </form>
      </CardContent>
    </Card>
  );
}
