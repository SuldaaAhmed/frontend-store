import type { Metadata } from "next";

import { StoreSettingsForm } from "@/features/settings/components/store-settings-form";
import { SettingsTabs } from "@/features/settings/components/settings-tabs";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Store settings" };

export default function StoreSettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader title="Settings" description="Configure your store, your profile and how StockFlow notifies you." />
      <SettingsTabs />
      <StoreSettingsForm />
    </div>
  );
}
