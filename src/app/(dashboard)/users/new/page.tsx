import type { Metadata } from "next";

import { UserFormView } from "@/features/users/components/user-form-view";

export const metadata: Metadata = { title: "New user" };

export default function NewUserPage() {
  return <UserFormView />;
}
