import type { Metadata } from "next";

import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Stock out report" };

export default function StockOutReportPage() {
  return <ReportView type="stock_out" />;
}
