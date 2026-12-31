"use client";

import { StockEdit } from "@/components/shared/stock-edit";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useFormNavigation } from "@/components/shared/route-form-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStockInRecord, useUpdateStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { stockInEditSchema, type StockInEditSchema } from "@/features/stock-in/schemas/stock-in.schema";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { FormActions, FormRow, TextareaField, TextField } from "@/components/shared/form-fields";

function StockInEditForm({ record, onDone }: { record: StockInRecord; onDone: () => void }) {
  const update = useUpdateStockIn();
  const { control, handleSubmit } = useForm<StockInEditSchema>({
    resolver: zodResolver(stockInEditSchema),
    defaultValues: {
      note: record.note ?? "",
      contactPerson: record.contactPerson ?? "",
      phone: record.phone ?? "",
      transferReference: record.transferReference ?? "",
    },
  });
  const isTransfer = record.type === "TRANSFER_IN";

  return (
    <form className="space-y-6" onSubmit={handleSubmit(({ note, contactPerson, phone, transferReference }) => {
      const input = { note: note || null, ...(isTransfer && {
        contactPerson: contactPerson || null,
        phone: phone || null,
        transferReference: transferReference || null,
      }) };
      update.mutate({ id: record.id, input }, { onSuccess: onDone });
    })}>
      <TextareaField control={control} name="note" label="Note" />
      {isTransfer && (
        <FormRow cols={2}>
          <TextField control={control} name="contactPerson" label="Contact person" />
          <TextField control={control} name="phone" label="Phone" />
          <TextField control={control} name="transferReference" label="Transfer reference" />
        </FormRow>
      )}
      <FormActions onCancel={onDone} submitLabel="Save changes" isSubmitting={update.isPending} />
    </form>
  );
}

export function EditStockInView({ recordId }: { recordId: string }) {
  const router = useFormNavigation();
  const { data: record, isLoading, error, refetch } = useStockInRecord(recordId);

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-in record unavailable" onRetry={() => void refetch()} />;
  }

  const href = `/stock-in/${record.id}`;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader title={`Edit ${record.referenceNumber}`} backHref={href} backLabel="Back to record" />
      {!record.dispatchedTransferId && !record.items.some(i=>i.damagedQuantity || i.missingQuantity) && <StockEdit key={record.id} incoming
        updatedAt={record.updatedAt} path={API_ENDPOINTS.STOCK_IN.DETAIL(record.id) + "/edit"}
        customerId={record.customerId} customerName={record.customer?.fullName}
        lines={record.items.map(i => ({id:i.id, productId:i.productId, name:i.product.name, quantity:i.receivedQuantity}))}
        done={() => router.push(href)} />}
      {!record.manualTransfer && !record.dispatchedTransferId && <Card><CardContent>
        <StockInEditForm key={record.id} record={record} onDone={() => router.push(href)} />
      </CardContent></Card>}
    </div>
  );
}
