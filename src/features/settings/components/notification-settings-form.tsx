"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, BellRing, CalendarClock, Mail, Package, Smartphone, Truck } from "lucide-react";

import type { NotificationSettings } from "@/features/settings/types/settings.types";
import { DEFAULT_NOTIFICATION_SETTINGS } from "@/features/settings/types/settings.types";
import { notificationSettingsSchema, type NotificationSettingsFormSchema } from "@/features/settings/schemas/settings.schema";
import { useNotificationSettings, useUpdateNotificationSettings } from "@/features/settings/hooks/use-settings";
import { FormActions, SwitchField } from "@/components/shared/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface NotificationSettingsFormProps {
  className?: string;
}

const EVENT_FLAGS: { name: keyof NotificationSettings; label: string; description: string }[] = [
  { name: "lowStock", label: "Low stock", description: "A product falls to or below its minimum level" },
  { name: "outOfStock", label: "Out of stock", description: "A product reaches zero quantity" },
  { name: "deliveries", label: "Deliveries", description: "Delivery status changes (assigned, in transit, delivered, failed)" },
  { name: "verifications", label: "Verifications", description: "New verification requests and review outcomes" },
  { name: "reservations", label: "Reservations", description: "Reservation requests, approvals and fulfilment" },
  { name: "adjustments", label: "Adjustments", description: "Stock adjustment requests and approvals" },
  { name: "damagedProducts", label: "Damaged products", description: "Damage reports awaiting review" },
];

const CHANNEL_FLAGS: { name: keyof NotificationSettings; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { name: "email", label: "Email", description: "Receive a copy by email", icon: Mail },
  { name: "push", label: "Push", description: "Browser / device push notifications", icon: Smartphone },
  { name: "weeklyDigest", label: "Weekly digest", description: "A summary every Monday morning", icon: CalendarClock },
];

/** Toggle which events generate notifications and through which channels. */
export function NotificationSettingsForm({ className }: NotificationSettingsFormProps) {
  const { data: settings, isLoading, error, refetch } = useNotificationSettings();
  const updateNotifications = useUpdateNotificationSettings();

  const form = useForm<NotificationSettingsFormSchema>({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: DEFAULT_NOTIFICATION_SETTINGS,
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  const onSubmit = async (values: NotificationSettingsFormSchema) => {
    await updateNotifications.mutateAsync(values);
  };

  const watched = useWatch({ control: form.control }) ?? DEFAULT_NOTIFICATION_SETTINGS;

  if (isLoading) return <PageLoader label="Loading preferences…" />;
  if (error || !settings) return <ErrorState error={error} title="Could not load notification settings" onRetry={() => void refetch()} />;

  const anyEnabled = watched;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={className}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="text-muted-foreground size-4" />
              Events
            </CardTitle>
            <CardDescription>Choose what StockFlow notifies you about.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {EVENT_FLAGS.map((flag) => (
              <SwitchField
                key={flag.name}
                control={form.control}
                name={flag.name}
                label={flag.label}
                description={flag.description}
              />
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BellRing className="text-muted-foreground size-4" />
                Channels
              </CardTitle>
              <CardDescription>How notifications reach you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {CHANNEL_FLAGS.map((flag) => (
                <SwitchField key={flag.name} control={form.control} name={flag.name} label={<span className="inline-flex items-center gap-1.5"><flag.icon className="size-3.5" />{flag.label}</span>} description={flag.description} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>What your bell will show</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className={anyEnabled.lowStock ? "text-warning" : "text-muted-foreground line-through"}><Package className="inline size-3.5" /> Low stock</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={anyEnabled.deliveries ? "text-info" : "text-muted-foreground line-through"}><Truck className="inline size-3.5" /> Deliveries</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={anyEnabled.verifications ? "text-primary" : "text-muted-foreground line-through"}><Bell className="inline size-3.5" /> Verifications</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <FormActions
        className="mt-6"
        submitLabel="Save preferences"
        isSubmitting={updateNotifications.isPending}
        submitDisabled={!form.formState.isDirty}
      />
    </form>
  );
}
