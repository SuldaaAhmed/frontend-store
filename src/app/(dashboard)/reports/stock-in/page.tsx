import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Stock in report" };

export default function StockInReportPage() {
  return <ReportView type="stock_in" />;
}
