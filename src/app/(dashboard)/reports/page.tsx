import type { Metadata } from "next";

import { ReportsOverview } from "@/features/reports/components/report-overview";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Print-ready reports for every part of the store. Filter by period and status, then export to PDF or CSV."
      />
      <ReportsOverview />
    </div>
  );
}
