"use client";

import Link from "next/link";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, ClipboardCheck, FileText, Package, SlidersHorizontal, Truck } from "lucide-react";

import { REPORT_META } from "@/features/reports/types/report.types";
import { REPORT_TYPES, type ReportType } from "@/lib/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ICONS: Record<ReportType, React.ComponentType<{ className?: string }>> = {
  inventory: Package,
  stock_in: ArrowDownToLine,
  stock_out: ArrowUpFromLine,
  transfers: Truck,
  deliveries: Truck,
  verification: ClipboardCheck,
  adjustments: SlidersHorizontal,
  damaged_products: AlertTriangle,
};

/** Landing grid for `/reports` — one card per report type. */
export function ReportsOverview() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
              <Package className="size-4" />
            </span>
            Daily stock movement
          </CardTitle>
          <CardDescription>Opening stock, receipts, issues and closing stock by product and day.</CardDescription>
          <CardAction><Badge variant="outline"><FileText className="size-3" /> PDF</Badge></CardAction>
        </CardHeader>
        <CardContent>
          <Link href="/reports/daily-stock-movement" className="hover:bg-primary hover:text-primary-foreground inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors">
            Open daily stock movement report
          </Link>
        </CardContent>
      </Card>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader><CardTitle>Daily Operations Report</CardTitle>
          <CardDescription>Customer activity, stock movements, transfers, adjustments, damage and verification by day.</CardDescription>
        </CardHeader>
        <CardContent><Link href="/reports/daily-operations" className="hover:bg-primary hover:text-primary-foreground inline-flex rounded-md border px-2.5 py-1 text-xs font-medium">Open daily operations report</Link></CardContent>
      </Card>
      {REPORT_TYPES.map((type) => {
        const meta = REPORT_META[type];
        const Icon = ICONS[type];
        return (
          <Card key={type} className="transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
                  <Icon className="size-4" />
                </span>
                {meta.title}
              </CardTitle>
              <CardDescription>{meta.description}</CardDescription>
              <CardAction>
                <Badge variant="outline">
                  <FileText className="size-3" />
                  PDF · CSV
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs">Print-ready, filterable</span>
              <Link
                href={meta.route}
                className="hover:bg-primary hover:text-primary-foreground inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
              >
                Open report →
              </Link>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
