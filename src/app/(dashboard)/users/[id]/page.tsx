import type { Metadata } from "next";

import { UserDetailsView } from "@/features/users/components/user-details-view";

export const metadata: Metadata = { title: "User details" };

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UserDetailsView userId={id} />;
}
