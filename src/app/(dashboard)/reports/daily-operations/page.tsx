import type { Metadata } from "next";
import { DailyOperationsReport } from "@/features/reports/components/daily-operations-report";

export const metadata: Metadata = { title: "Daily Operations Report" };

export default function DailyOperationsPage() {
  return <DailyOperationsReport />;
}
