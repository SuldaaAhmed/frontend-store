import type { Metadata } from "next";

import { ProfileSettingsForm } from "@/features/settings/components/profile-settings-form";
import { SettingsTabs } from "@/features/settings/components/settings-tabs";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Profile settings" };

export default function ProfileSettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader title="Settings" description="Configure your store, your profile and how StockFlow notifies you." />
      <SettingsTabs />
      <ProfileSettingsForm />
    </div>
  );
}
