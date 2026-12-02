"use client";

import { History } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InventoryHistory } from "@/features/inventory/components/inventory-history";

export default function InventoryHistoryPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Stock movements"
        description="Every stock in, stock out, adjustment, reservation and damage across all products."
        backHref="/inventory"
        backLabel="Back to inventory"
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="text-muted-foreground size-4" />
            Movement ledger
          </CardTitle>
          <CardDescription>Newest movements first</CardDescription>
        </CardHeader>
        <CardContent>
          <InventoryHistory limit={25} />
        </CardContent>
      </Card>
    </div>
  );
}
