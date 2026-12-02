import type { Metadata } from "next";

import { RolePermissionsView } from "@/features/roles/components/role-permissions-view";

export const metadata: Metadata = { title: "Role permissions" };

export default async function RolePermissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RolePermissionsView roleId={id} />;
}
