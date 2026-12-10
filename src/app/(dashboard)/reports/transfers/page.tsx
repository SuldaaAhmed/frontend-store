import type { Metadata } from "next";
import { ReportView } from "@/features/reports/components/report-view";

export const metadata: Metadata = { title: "Transfer report" };

export default function TransferReportPage() {
  return <ReportView type="transfers" />;
}