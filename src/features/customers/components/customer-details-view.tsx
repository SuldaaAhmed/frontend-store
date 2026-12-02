"use client";

import { useRouter } from "next/navigation";

import { useCustomer, useDeleteCustomer } from "@/features/customers/hooks/use-customers";
import { CustomerDetails } from "@/features/customers/components/customer-details";
import { CustomerAvatar } from "@/features/customers/components/customer-table";
import { useConfirm } from "@/hooks/use-confirm";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";

export interface CustomerDetailsViewProps {
  customerId: string;
}

/** Customer detail page body. */
export function CustomerDetailsView({ customerId }: CustomerDetailsViewProps) {
  const router = useRouter();
  const { data: customer, isLoading, error, refetch } = useCustomer(customerId);
  const deleteCustomer = useDeleteCustomer();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading customer…" />;
  if (error || !customer) {
    return <ErrorState error={error} title="Customer not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete "${customer.name}"?`,
      description: "Their activity history will be removed as well. This cannot be undone.",
      confirmText: "Delete customer",
      variant: "destructive",
      onConfirm: () => deleteCustomer.mutateAsync(customer.id).then(() => undefined),
    });
    if (ok) {
      router.push("/customers");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <CustomerAvatar customer={customer} className="size-9" />
            {customer.name}
          </span>
        }
        description={customer.email ?? customer.phone ?? undefined}
        backHref="/customers"
        backLabel="Back to customers"
        badge={<StatusBadge status={customer.status} />}
      />
      <CustomerDetails customer={customer} onEdit={() => router.push(`/customers/${customer.id}/edit`)} onDelete={() => void handleDelete()} />
      {dialog}
    </div>
  );
}
