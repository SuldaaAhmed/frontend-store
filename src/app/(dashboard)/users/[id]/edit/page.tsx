import type { Metadata } from "next";

import { UserFormView } from "@/features/users/components/user-form-view";

export const metadata: Metadata = { title: "Edit user" };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UserFormView userId={id} />;
}
