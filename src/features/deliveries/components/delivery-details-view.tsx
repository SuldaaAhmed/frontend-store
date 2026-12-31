"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { PERMISSIONS } from "@/lib/permissions";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useDeliveryStaffOptions } from "@/features/deliveries/hooks/use-deliveries";
import { useRouter } from "next/navigation";

import { DELIVERY_STATUS_LABELS, type DeliveryStatus } from "@/lib/constants";
import { useDelivery, useDeliveries } from "@/features/deliveries/hooks/use-deliveries";
import { DeliveryDetails } from "@/features/deliveries/components/delivery-details";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";

export interface DeliveryDetailsViewProps {
  deliveryId: string;
}

/** `/deliveries/[id]` page body. */
export function DeliveryDetailsView({ deliveryId }: DeliveryDetailsViewProps) {
  const router = useRouter();
  const { data: delivery, isLoading, error, refetch } = useDelivery(deliveryId);
  // Keep the list cache warm so status changes reflect everywhere immediately.
  useDeliveries({ limit: 1 }, false);

  if (isLoading) return <PageLoader label="Loading delivery…" />;
  if (error || !delivery) {
    return <ErrorState error={error} title="Delivery not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title={delivery.reference}
        description={`${delivery.customer.name} · scheduled ${new Date(delivery.scheduledAt).toLocaleString()}`}
        backHref="/deliveries"
        backLabel="Back to deliveries"
        badge={<StatusBadge status={delivery.status} label={DELIVERY_STATUS_LABELS[delivery.status as DeliveryStatus] ?? delivery.status} />}
        actions={<>
          <PermissionGuard permission={PERMISSIONS.STOCK_OUT_UPDATE}>
            <Button variant="outline" onClick={() => router.push("/stock-out/" + delivery.stockOutId + "/edit")}>Edit linked stock out</Button>
          </PermissionGuard>
          <PermissionGuard permission={PERMISSIONS.POD_VIEW}>
            <Button onClick={() => router.push("/deliveries/invoices/" + delivery.id)}>Proof of Delivery</Button>
          </PermissionGuard>
        </>}
      />
      <PermissionGuard permission={PERMISSIONS.DELIVERY_UPDATE}>
        <EditStaff key={delivery.updatedAt} id={delivery.id} current={delivery.deliveryStaffId} updatedAt={delivery.updatedAt}/>
      </PermissionGuard>
      <DeliveryDetails delivery={delivery} onUpdated={() => router.refresh()} />
    </div>
  );
}

function EditStaff({id,current,updatedAt}:{id:string;current?:string|null;updatedAt:string}) {
  const {data:staff}=useDeliveryStaffOptions();
  const [deliveryStaffId,select]=useState("");
  const [reason,setReason]=useState("");
  const cache=useQueryClient();
  const save=useMutation({
    mutationFn:()=>apiClient.post(API_ENDPOINTS.DELIVERIES.DETAIL(id)+"/edit",{deliveryStaffId,updatedAt,reason}),
    onSuccess:async()=>{ await cache.invalidateQueries(); toast.success("Delivery staff assignment saved."); }
  });
  return <details className="rounded-xl border bg-card p-4"><summary className="cursor-pointer text-sm font-semibold text-primary">Edit delivery staff</summary>
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <select className="h-9 min-w-40 rounded-md border border-input bg-card px-3 text-sm" aria-label="Delivery staff" value={deliveryStaffId} onChange={e=>select(e.target.value)}>
        <option value="">Choose staff</option>
        {staff?.filter(s=>s.id!==current).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <Input className="flex-1 min-w-40" aria-label="Reason" placeholder="Reason for change" maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/>
      <Button disabled={!deliveryStaffId || reason.trim().length<3 || save.isPending} onClick={()=>save.mutate()}>Save assignment</Button>
      {save.error && <p role="alert" className="basis-full text-sm text-destructive">{save.error.message}</p>}
    </div>
  </details>;
}
