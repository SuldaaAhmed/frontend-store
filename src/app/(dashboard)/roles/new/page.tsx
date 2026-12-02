import type { Metadata } from "next";

import { RoleFormView } from "@/features/roles/components/role-form-view";

export const metadata: Metadata = { title: "New role" };

export default function NewRolePage() {
  return <RoleFormView />;
}
