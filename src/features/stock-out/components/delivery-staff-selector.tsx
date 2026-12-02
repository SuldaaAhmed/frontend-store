"use client";

import * as React from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Bike, CheckCircle2, Truck } from "lucide-react";

import { cn } from "@/lib/utils";
import { DELIVERY_STATUS_LABELS, VEHICLE_TYPE_LABELS, type DeliveryStatus } from "@/lib/constants";
import type { DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import { useDeliveryStaffOptions } from "@/features/deliveries/hooks/use-deliveries";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";

export interface DeliveryStaffSelectorProps {
  value?: string | null;
  onChange?: (id: string | undefined) => void;
  /** Optional live delivery counts keyed by staff id (e.g. "in_transit"). */
  activeDeliveries?: Record<string, number>;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-invalid"?: boolean;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/**
 * Card-style picker for delivery staff. Shows vehicle, phone and how many deliveries each
 * person currently has in flight so dispatchers can balance the load.
 */
export function DeliveryStaffSelector({ value, onChange, activeDeliveries, disabled, className, id }: DeliveryStaffSelectorProps) {
  const { data: staff, isLoading, error, refetch } = useDeliveryStaffOptions(true, !disabled);

  if (isLoading) {
    return (
      <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)} id={id}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("text-destructive flex items-center justify-between rounded-lg border border-dashed px-3 py-4 text-sm", className)}>
        <span>Could not load delivery staff.</span>
        <button type="button" onClick={() => void refetch()} className="underline underline-offset-2">
          Retry
        </button>
      </div>
    );
  }

  const list = staff ?? [];

  return (
    <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)} id={id} role="radiogroup" aria-label="Delivery staff">
      {list.map((member) => {
        const selected = value === member.id;
        const active = activeDeliveries?.[member.id] ?? member.activeDeliveries ?? 0;
        const VehicleIcon = member.vehicleType === "truck" || member.vehicleType === "van" ? Truck : Bike;
        return (
          <button
            key={member.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange?.(selected ? undefined : member.id)}
            className={cn(
              "flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors",
              selected ? "border-primary bg-primary/5 ring-1 ring-primary/40" : "hover:bg-accent/50",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <Avatar className="size-9">
              <AvatarFallback className="bg-info/10 text-info text-xs">{initials(member.name) || <Truck className="size-3.5" />}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-sm font-medium">{member.name}</span>
                {selected && <CheckCircle2 className="text-primary size-3.5 shrink-0" />}
              </span>
              <span className="text-muted-foreground block truncate text-xs">
                {member.phone}
                {member.vehicleType ? ` · ${VEHICLE_TYPE_LABELS[member.vehicleType] ?? member.vehicleType}` : ""}
                {member.vehiclePlate ? ` (${member.vehiclePlate})` : ""}
              </span>
            </span>
            <span className="flex flex-col items-end gap-1">
              {active > 0 ? <Badge variant="warning">{active} active</Badge> : <Badge variant="outline">Available</Badge>}
              <VehicleIcon className="text-muted-foreground size-3.5" />
            </span>
          </button>
        );
      })}
      {list.length === 0 && (
        <p className="text-muted-foreground col-span-full rounded-lg border border-dashed px-3 py-6 text-center text-sm">
          No active delivery staff. Add staff under Deliveries → Delivery staff.
        </p>
      )}
    </div>
  );
}

export interface DeliveryStaffFieldProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/** react-hook-form binding for `DeliveryStaffSelector`. */
export function DeliveryStaffField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label = "Delivery staff",
  description,
  required,
  disabled,
  className,
}: DeliveryStaffFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = field as unknown as { value?: string | null; onChange: (value: string | undefined) => void };
        return (
          <div className={cn("space-y-2", className)}>
            {label && (
              <Label htmlFor={id}>
                {label}
                {required && <span className="text-destructive">*</span>}
              </Label>
            )}
            <DeliveryStaffSelector id={id} value={f.value} onChange={f.onChange} disabled={disabled} aria-invalid={fieldState.invalid || undefined} />
            {fieldState.error ? (
              <p className="text-destructive text-xs font-medium" role="alert">
                {fieldState.error.message}
              </p>
            ) : description ? (
              <p className="text-muted-foreground text-xs">{description}</p>
            ) : null}
          </div>
        );
      }}
    />
  );
}

/** Count deliveries per staff member for a given status set (used to show load). */
export function countActiveDeliveries(
  deliveries: { deliveryStaffId?: string | null; status: DeliveryStatus }[],
  statuses: DeliveryStatus[] = ["assigned", "in_transit"],
) {
  const counts: Record<string, number> = {};
  for (const delivery of deliveries) {
    if (!delivery.deliveryStaffId) continue;
    if (statuses.includes(delivery.status)) counts[delivery.deliveryStaffId] = (counts[delivery.deliveryStaffId] ?? 0) + 1;
  }
  return counts;
}

export { DELIVERY_STATUS_LABELS };
export type { DeliveryStaff };
