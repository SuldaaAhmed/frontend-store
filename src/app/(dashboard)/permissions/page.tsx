import type { Metadata } from "next";

import { PermissionsCatalogue } from "@/features/permissions/components/permissions-catalogue";

export const metadata: Metadata = { title: "Permissions" };

export default function PermissionsPage() {
  return <PermissionsCatalogue />;
}
