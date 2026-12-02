"use client";

import * as React from "react";
import { Building2, Plus, User } from "lucide-react";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useCustomers, useDeleteCustomer } from "@/features/customers/hooks/use-customers";
import { CustomerTable } from "@/features/customers/components/customer-table";
import { CustomerDialog } from "@/features/customers/components/customer-dialog";
import type { Customer } from "@/features/customers/types/customer.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type CustomerFilters = { search: string; status: string; type: string };

export default function CustomersPage() {
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<CustomerFilters>({ search: "", status: "all", type: "all" });

  const [dialog, setDialog] = React.useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
  const deleteCustomer = useDeleteCustomer();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useCustomers({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "active" | "inactive") : undefined,
    type: filters.type !== "all" ? (filters.type as "individual" | "business") : undefined,
  });

  const handleDelete = async (customer: Customer) => {
    await confirm({
      title: `Delete "${customer.name}"?`,
      description: "Their activity history will be removed as well. This cannot be undone.",
      confirmText: "Delete customer",
      variant: "destructive",
      onConfirm: () => deleteCustomer.mutateAsync(customer.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Customers"
        description="Your customer directory — individuals and businesses you supply."
        actions={
          <PermissionGuard permission={PERMISSIONS.CUSTOMER_CREATE}>
            <Button type="button" onClick={() => setDialog({ open: true, customer: null })}>
              <Plus className="size-4" />
              New customer
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name, email or phone…" />
            <Select value={filters.type} onValueChange={(value) => setFilter("type", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="individual">
                  <span className="flex items-center gap-2">
                    <User className="size-3.5" /> Individual
                  </span>
                </SelectItem>
                <SelectItem value="business">
                  <span className="flex items-center gap-2">
                    <Building2 className="size-3.5" /> Business
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(value) => setFilter("status", value)}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {optionsFromLabels(ENTITY_STATUS_LABELS).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBar>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <CustomerTable
              data={data?.data ?? []}
              isLoading={isLoading}
              onEdit={(customer) => setDialog({ open: true, customer })}
              onDelete={(customer) => void handleDelete(customer)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="customers"
          />
        </CardContent>
      </Card>

      <CustomerDialog
        open={dialog.open}
        customer={dialog.customer}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
      />
      {confirmDialog}
    </div>
  );
}
