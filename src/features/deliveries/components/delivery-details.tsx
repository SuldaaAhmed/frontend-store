"use client";

import { useRouter } from "next/navigation";
import { Bike, Clock, MapPin, Package, Phone, Truck, User } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DELIVERY_STATUS_LABELS } from "@/lib/constants";
import type { Delivery } from "@/features/deliveries/types/delivery.types";
import { DeliveryStatusControl } from "@/features/deliveries/components/delivery-status-control";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Badge } from "@/components/ui/badge";

export interface DeliveryDetailsProps {
  delivery: Delivery;
  onUpdated?: () => void;
}

export function DeliveryDetails({ delivery, onUpdated }: DeliveryDetailsProps) {
  const router = useRouter();
  const status = delivery.status;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="text-muted-foreground size-4" />
              Items
            </CardTitle>
            <CardDescription>
              {delivery.items.length} line{delivery.items.length === 1 ? "" : "s"} · {delivery.totalItems} unit{delivery.totalItems === 1 ? "" : "s"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {delivery.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.productName}</p>
                  </div>
                  <Badge variant="secondary" className="tabular-nums">
                    {formatQuantity(item.quantity, item.unit)}
                  </Badge>
                </li>
              ))}
            </ul>
            {delivery.stockOutId && (
              <button type="button" onClick={() => router.push(`/stock-out/${delivery.stockOutId}`)} className="text-muted-foreground hover:text-foreground mt-3 text-xs underline underline-offset-2">
                View originating stock-out record →
              </button>
            )}
          </CardContent>
        </Card>

        <DeliveryStatusControl deliveryId={delivery.id} status={status} onUpdated={onUpdated} />

        <DetailSection title="Timeline" description="Key timestamps for this delivery">
          <DetailList
            columns={2}
            items={[
              { label: "Created", value: formatDateTime(delivery.createdAt), },
              { label: "Scheduled", value: formatDateTime(delivery.scheduledAt) },
              { label: "Delivered", value: delivery.deliveredAt ? formatDateTime(delivery.deliveredAt) : "—" },
              { label: "Last updated", value: formatDateTime(delivery.updatedAt) },
              ...(delivery.failedReason ? [{ label: "Failure reason", value: delivery.failedReason, span: 2 as const }] : []),
              ...(delivery.note ? [{ label: "Note", value: delivery.note, span: 2 as const }] : []),
              ...(delivery.createdBy ? [{ label: "Created by", value: delivery.createdBy }] : []),
            ]}
          />
        </DetailSection>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="text-muted-foreground size-4" />
              Customer
            </CardTitle>
            <CardDescription>
              <StatusBadge status={delivery.status} label={DELIVERY_STATUS_LABELS[delivery.status] ?? delivery.status} />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={1}
              bordered
              items={[
                { label: "Name", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/customers/${delivery.customerId}`)}>{delivery.customer.name}</button> },
                { label: "Phone", value: delivery.customer.phone ? <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" />{delivery.customer.phone}</span> : "—" },
                { label: "Address", value: delivery.customerAddress ? <span className="inline-flex items-start gap-1.5"><MapPin className="mt-0.5 size-3.5 shrink-0" />{delivery.customerAddress}</span> : "—" },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="text-muted-foreground size-4" />
              Delivery staff
            </CardTitle>
          </CardHeader>
          <CardContent>
            {delivery.deliveryStaff ? (
              <div className="flex items-center gap-3">
                <div className="bg-info/10 text-info flex size-10 items-center justify-center rounded-full">
                  <Bike className="size-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{delivery.deliveryStaff.name}</p>
                  <p className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                    <Phone className="size-3" />
                    {delivery.deliveryStaff.phone ?? "—"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <Clock className="size-4" />
                No rider assigned yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
