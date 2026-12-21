
"use client";

import { useRouter } from "next/navigation";
import {
  Bike,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
  FileText,
  ArrowUpRight,
  History,
} from "lucide-react";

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
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="relative overflow-hidden rounded-2xl border bg-card">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Truck className="size-6" />
            </div>

            <div className="min-w-0 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Delivery overview
              </p>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Delivery Details
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage and monitor this customer delivery.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={delivery.status}
              label={DELIVERY_STATUS_LABELS[delivery.status] ?? delivery.status}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x border-t sm:grid-cols-3">
          <div className="p-4">
            <div className="mb-1 flex items-center gap-2 text-muted-foreground">
              <Package className="size-4" />
              <span className="text-xs font-medium">Products</span>
            </div>
            <p className="text-xl font-bold tabular-nums">
              {delivery.items.length}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                lines
              </span>
            </p>
          </div>

          <div className="p-4">
            <div className="mb-1 flex items-center gap-2 text-muted-foreground">
              <Truck className="size-4" />
              <span className="text-xs font-medium">Total units</span>
            </div>
            <p className="text-xl font-bold tabular-nums">
              {delivery.totalItems}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                units
              </span>
            </p>
          </div>

          <div className="col-span-2 border-t p-4 sm:col-span-1 sm:border-l sm:border-t-0">
            <div className="mb-1 flex items-center gap-2 text-muted-foreground">
              <CalendarDays className="size-4" />
              <span className="text-xs font-medium">Scheduled</span>
            </div>
            <p className="text-sm font-semibold">
              {formatDateTime(delivery.scheduledAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Items */}
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <CardHeader className="border-b bg-muted/20 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Package className="size-4" />
                    </div>
                    Delivery Items
                  </CardTitle>
                  <CardDescription>
                    Products included in this delivery.
                  </CardDescription>
                </div>

                <Badge variant="secondary" className="rounded-lg px-3 py-1 tabular-nums">
                  {delivery.items.length} items
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="divide-y">
                {delivery.items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                        <Package className="size-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {item.productName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Product #{index + 1}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <Badge
                        variant="secondary"
                        className="rounded-lg px-3 py-1.5 text-sm font-semibold tabular-nums"
                      >
                        {formatQuantity(item.quantity, item.unit)}
                      </Badge>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        Quantity
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t bg-muted/20 px-5 py-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Total quantity
                </span>
                <span className="text-base font-bold tabular-nums">
                  {delivery.totalItems} units
                </span>
              </div>

              {delivery.stockOutId && (
                <div className="border-t px-5 py-3">
                  <button
                    type="button"
                    onClick={() => router.push(`/stock-out/${delivery.stockOutId}`)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
                  >
                    View originating stock-out record
                    <ArrowUpRight className="size-4" />
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delivery Status */}
          <div className="rounded-2xl">
            <DeliveryStatusControl
              deliveryId={delivery.id}
              status={status}
              onUpdated={onUpdated}
            />
          </div>

          {/* Timeline */}
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <CardHeader className="border-b bg-muted/20 px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <History className="size-4" />
                </div>
                Delivery Timeline
              </CardTitle>
              <CardDescription>
                Important dates and delivery activity.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5">
              <div className="relative ml-2 space-y-6 border-l border-dashed border-border pl-6">
                {[
                  {
                    label: "Created",
                    value: formatDateTime(delivery.createdAt),
                    icon: Clock,
                    active: true,
                  },
                  {
                    label: "Scheduled",
                    value: formatDateTime(delivery.scheduledAt),
                    icon: CalendarDays,
                    active: true,
                  },
                  {
                    label: "Delivered",
                    value: delivery.deliveredAt
                      ? formatDateTime(delivery.deliveredAt)
                      : "Not delivered yet",
                    icon: CheckCircle2,
                    active: !!delivery.deliveredAt,
                  },
                  {
                    label: "Last updated",
                    value: formatDateTime(delivery.updatedAt),
                    icon: History,
                    active: true,
                  },
                ].map((event) => (
                  <div key={event.label} className="relative flex gap-3">
                    <div
                      className={`absolute -left-[34px] flex size-5 items-center justify-center rounded-full border-2 ${
                        event.active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      <event.icon className="size-2.5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{event.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {event.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {(delivery.failedReason || delivery.note || delivery.createdBy) && (
                <div className="mt-6 space-y-3 border-t pt-5">
                  {delivery.failedReason && (
                    <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                      <p className="mb-1 text-xs font-semibold text-destructive">
                        Failure reason
                      </p>
                      <p className="text-sm">{delivery.failedReason}</p>
                    </div>
                  )}

                  {delivery.note && (
                    <div className="rounded-xl border bg-muted/20 p-4">
                      <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <FileText className="size-3.5" />
                        Delivery note
                      </p>
                      <p className="text-sm leading-relaxed">{delivery.note}</p>
                    </div>
                  )}

                  {delivery.createdBy && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">Created by</span>
                      <span className="font-medium">{delivery.createdBy}</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="min-w-0 space-y-6">
          {/* Customer */}
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <CardHeader className="border-b bg-muted/20 px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="size-4" />
                </div>
                Customer Information
              </CardTitle>
              <CardDescription>
                Customer details for this delivery.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                  {delivery.customer.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => router.push(`/customers/${delivery.customerId}`)}
                    className="block max-w-full truncate text-left text-sm font-semibold transition-colors hover:text-primary"
                  >
                    {delivery.customer.name}
                  </button>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Delivery recipient
                  </p>
                </div>

                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Phone className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Phone number</p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {delivery.customer.phone ?? "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <MapPin className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Delivery address</p>
                    <p className="mt-1 break-words text-sm font-medium leading-relaxed">
                      {delivery.customerAddress ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Staff */}
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <CardHeader className="border-b bg-muted/20 px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Truck className="size-4" />
                </div>
                Delivery Staff
              </CardTitle>
              <CardDescription>
                Assigned delivery personnel.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5">
              {delivery.deliveryStaff ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-info/10 text-info">
                      <Bike className="size-6" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {delivery.deliveryStaff.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Delivery rider
                      </p>
                    </div>

                    <Badge variant="secondary" className="shrink-0 rounded-lg">
                      Assigned
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 border-t pt-4">
                    <Phone className="size-4 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Contact number</p>
                      <p className="mt-1 break-all text-sm font-medium">
                        {delivery.deliveryStaff.phone ?? "—"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-4 py-7 text-center">
                  <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted">
                    <Bike className="size-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-semibold">No rider assigned</p>
                  <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-muted-foreground">
                    A delivery staff member has not been assigned yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
