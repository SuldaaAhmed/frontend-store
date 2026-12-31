"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";

import { APP_NAME } from "@/lib/constants";
import { getErrorMessage } from "@/types/api.types";
import { useLogin } from "@/features/auth/hooks/use-auth";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/login.schema";
import { TextField, PasswordField, CheckboxField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";

export interface LoginFormProps {
  /** Called after a successful sign-in (navigation is handled by the hook). */
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const login = useLogin();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", remember: true },
    mode: "onTouched",
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login.mutateAsync({ identifier: values.identifier.trim(), password: values.password });
      onSuccess?.();
    } catch (error) {
      setServerError(getErrorMessage(error, "Unable to sign in. Please try again."));
    }
  };

  const isSubmitting = login.isPending || form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-muted-foreground text-sm">Use your work account to access {APP_NAME}.</p>
      </div>

      {serverError && (
        <div role="alert" className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="space-y-4">
        <TextField
          control={form.control}
          name="identifier"
          label="Username or email"
          type="text"
          inputMode="text"
          autoComplete="username"
          placeholder="username or you@company.com"
          required
        />
        <PasswordField control={form.control} name="password" label="Password" autoComplete="current-password" required />
        <CheckboxField control={form.control} name="remember" label="Keep me signed in on this device" />
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            <ShieldCheck className="size-4" />
            Sign in
          </>
        )}
      </Button>
    </form>
  );
}
