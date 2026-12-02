import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Deliveries report" };

export default function DeliveriesReportPage() {
  return <ReportView type="deliveries" />;
}
