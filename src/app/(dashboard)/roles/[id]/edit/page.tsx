import type { Metadata } from "next";

import { RoleFormView } from "@/features/roles/components/role-form-view";

export const metadata: Metadata = { title: "Edit role" };

export default async function EditRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoleFormView roleId={id} />;
}
