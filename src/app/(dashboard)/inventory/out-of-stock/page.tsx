"use client";

import { ArrowDownToLine, PackageX } from "lucide-react";
import Link from "next/link";

import { useListParams } from "@/hooks/use-list-params";
import { useOutOfStock } from "@/features/inventory/hooks/use-inventory";
import { InventoryTable } from "@/features/inventory/components/inventory-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState } from "@/components/shared/error-state";

type OutOfStockFilters = { search: string };

export default function OutOfStockPage() {
  const { filters, setFilter, page, setPage, limit, setLimit } = useListParams<OutOfStockFilters>({ search: "" });
  const { data, isLoading, error, refetch } = useOutOfStock({ page, limit, search: filters.search || undefined });

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Out of stock"
        description="Products with zero units on hand. These cannot be issued until restocked."
        backHref="/inventory"
        backLabel="Back to inventory"
        actions={
          <Button asChild variant="outline">
            <Link href="/stock-in/new">
              <ArrowDownToLine className="size-4" />
              Receive stock
            </Link>
          </Button>
        }
        badge={
          <span className="bg-destructive/10 text-destructive inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
            <PackageX className="size-3" />
            {data?.meta.total ?? 0} item{(data?.meta.total ?? 0) === 1 ? "" : "s"}
          </span>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name or SKU…" className="max-w-sm" />
          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <InventoryTable data={data?.data ?? []} isLoading={isLoading} emphasis="out" />
          )}
          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="products"
          />
        </CardContent>
      </Card>
    </div>
  );
}
