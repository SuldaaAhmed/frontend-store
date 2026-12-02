import type { Metadata } from "next";

import { NotificationSettingsForm } from "@/features/settings/components/notification-settings-form";
import { SettingsTabs } from "@/features/settings/components/settings-tabs";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Notification settings" };

export default function NotificationSettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader title="Settings" description="Configure your store, your profile and how StockFlow notifies you." />
      <SettingsTabs />
      <NotificationSettingsForm />
    </div>
  );
}
