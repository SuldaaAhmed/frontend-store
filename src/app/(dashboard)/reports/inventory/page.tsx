import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Inventory report" };

export default function InventoryReportPage() {
  return <ReportView type="inventory" />;
}
