"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useCustomer } from "@/features/customers/hooks/use-customers";
import { CustomerForm } from "@/features/customers/components/customer-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface CustomerFormViewProps {
  customerId?: string;
}

/** Create / edit customer page body. */
export function CustomerFormView({ customerId }: CustomerFormViewProps) {
  const router = useFormNavigation();
  const isEdit = Boolean(customerId);
  const { data: customer, isLoading, error, refetch } = useCustomer(customerId);

  if (isEdit && isLoading) return <PageLoader label="Loading customer…" />;
  if (isEdit && (error || !customer)) {
    return <ErrorState error={error} title="Customer not found" onRetry={() => void refetch()} />;
  }

  const backHref = isEdit && customer ? `/customers/${customer.id}` : "/customers";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={isEdit ? `Edit ${customer?.name ?? "customer"}` : "New customer"}
        description={isEdit ? "Update contact details and account status." : "Add a new individual or business customer."}
        backHref={backHref}
        backLabel={isEdit ? "Back to customer" : "Back to customers"}
      />
      <Card>
        <CardHeader>
          <CardTitle>Customer details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <CustomerForm
            customer={customer}
            submitLabel={isEdit ? "Save changes" : "Create customer"}
            onSuccess={(saved) => {
              const id = isEdit ? customerId : (saved as { id?: string } | null)?.id;
              router.push(id ? `/customers/${id}` : "/customers");
              router.refresh();
            }}
            onCancel={() => router.push(backHref)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
