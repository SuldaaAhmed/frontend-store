import type { Metadata } from "next";

import { VerificationDetailsView } from "@/features/verification/components/verification-details-view";

export const metadata: Metadata = { title: "Verification" };

export default async function VerificationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VerificationDetailsView verificationId={id} />;
}
