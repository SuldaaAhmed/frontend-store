import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Damaged products report" };

export default function DamagedProductsReportPage() {
  return <ReportView type="damaged_products" />;
}
