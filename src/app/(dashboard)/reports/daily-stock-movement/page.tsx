import type { Metadata } from "next";

import { DailyStockMovementReport } from "@/features/reports/components/daily-stock-movement-report";

export const metadata: Metadata = { title: "Daily stock movement report" };

export default function DailyStockMovementPage() {
  return <DailyStockMovementReport />;
}
