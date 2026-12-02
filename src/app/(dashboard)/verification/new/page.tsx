import type { Metadata } from "next";

import { NewVerificationView } from "@/features/verification/components/new-verification-view";

export const metadata: Metadata = { title: "Request verification" };

export default function NewVerificationPage() {
  return <NewVerificationView />;
}
