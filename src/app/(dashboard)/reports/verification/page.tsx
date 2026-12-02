import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Verification report" };

export default function VerificationReportPage() {
  return <ReportView type="verification" />;
}
