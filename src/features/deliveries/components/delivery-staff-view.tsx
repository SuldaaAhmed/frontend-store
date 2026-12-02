"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Truck } from "lucide-react";

import { ENTITY_STATUS_LABELS, optionsFromLabels } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useListParams } from "@/hooks/use-list-params";
import { useConfirm } from "@/hooks/use-confirm";
import { useDeleteDeliveryStaff, useDeliveryStaff } from "@/features/deliveries/hooks/use-deliveries";
import { DeliveryStaffTable } from "@/features/deliveries/components/delivery-staff-table";
import { DeliveryStaffDialog } from "@/features/deliveries/components/delivery-staff-dialog";
import type { DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { ErrorState } from "@/components/shared/error-state";

type StaffFilters = { search: string; status: string };

export interface DeliveryStaffViewProps {
  /** Pre-select a staff member in the URL (opens their deliveries filter). */
  staffId?: string;
}

/** `/deliveries/delivery-staff` page body. */
export function DeliveryStaffView({ staffId }: DeliveryStaffViewProps) {
  const router = useRouter();
  const { filters, setFilter, resetFilters, activeFilterCount, page, setPage, limit, setLimit } =
    useListParams<StaffFilters>({ search: "", status: "all" });

  const [dialog, setDialog] = React.useState<{ open: boolean; staff: DeliveryStaff | null }>({ open: false, staff: null });
  const deleteStaff = useDeleteDeliveryStaff();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const { data, isLoading, error, refetch } = useDeliveryStaff({
    page,
    limit,
    search: filters.search || undefined,
    status: filters.status !== "all" ? (filters.status as "active" | "inactive") : undefined,
  });

  React.useEffect(() => {
    if (staffId) router.replace("/deliveries?deliveryStaffId=" + staffId);
  }, [staffId, router]);

  const handleDelete = async (staff: DeliveryStaff) => {
    await confirm({
      title: `Remove ${staff.name}?`,
      description:
        staff.activeDeliveries > 0
          ? `They still have ${staff.activeDeliveries} active deliver${staff.activeDeliveries === 1 ? "y" : "ies"}. Reassign them first or deactivate the staff member instead.`
          : "Their delivery history is kept. This cannot be undone.",
      confirmText: "Remove staff member",
      variant: "destructive",
      onConfirm: () => deleteStaff.mutateAsync(staff.id).then(() => undefined),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title="Delivery staff"
        description="Riders and drivers who deliver orders to customers."
        backHref="/deliveries"
        backLabel="Back to deliveries"
        actions={
          <PermissionGuard permission={PERMISSIONS.DELIVERY_MANAGE}>
            <Button type="button" onClick={() => setDialog({ open: true, staff: null })}>
              <Plus className="size-4" />
              Add staff member
            </Button>
          </PermissionGuard>
        }
      />

      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar onReset={resetFilters} activeCount={activeFilterCount}>
            <SearchInput value={filters.search} onChange={(value) => setFilter("search", value)} placeholder="Search name or phone…" />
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
            <DeliveryStaffTable
              data={data?.data ?? []}
              isLoading={isLoading}
              onEdit={(staff) => setDialog({ open: true, staff })}
              onDelete={(staff) => void handleDelete(staff)}
            />
          )}

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            itemName="staff"
          />
        </CardContent>
      </Card>

      <DeliveryStaffDialog open={dialog.open} staff={dialog.staff} onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))} />
      {confirmDialog}
      <span className="sr-only">
        <Truck className="size-3" />
      </span>
    </div>
  );
}
