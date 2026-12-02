import type { Metadata } from "next";

import { RoleDetailsView } from "@/features/roles/components/role-details-view";

export const metadata: Metadata = { title: "Role details" };

export default async function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoleDetailsView roleId={id} />;
}
