import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Adjustments report" };

export default function AdjustmentsReportPage() {
  return <ReportView type="adjustments" />;
}
