"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Building2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShoppingCart,
  Trash2,
  User,
} from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { PERMISSIONS } from "@/lib/permissions";
import type { Customer } from "@/features/customers/types/customer.types";
import type { DateRange } from "@/types/common.types";

import { CustomerHistory } from "@/features/customers/components/customer-history";
import { useCustomerQuantitySummary } from "@/features/customers/hooks/use-customers";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

/* -------------------------------------------------------------------------- */
/* Nairobi date helper                                                        */
/* -------------------------------------------------------------------------- */

function getNairobiDate(offsetDays = 0): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const date = new Date(
    Number(get("year")),
    Number(get("month")) - 1,
    Number(get("day")),
    12,
  );

  date.setDate(date.getDate() + offsetDays);

  return date;
}

/* -------------------------------------------------------------------------- */
/* Customer details                                                           */
/* -------------------------------------------------------------------------- */

export interface CustomerDetailsProps {
  customer: Customer;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function CustomerDetails({
  customer,
  onEdit,
  onDelete,
}: CustomerDetailsProps) {
  const isBusiness = customer.type === "business";

  const [quantityRange, setQuantityRange] =
    useState<DateRange | undefined>();

  const [quantityPreset, setQuantityPreset] = useState<
    "all" | "today" | "yesterday" | "custom"
  >("all");

  const quantityParams = useMemo(() => {
    if (!quantityRange?.from || !quantityRange?.to) {
      return {};
    }

    return {
      from: format(quantityRange.from, "yyyy-MM-dd"),
      to: format(quantityRange.to, "yyyy-MM-dd"),
    };
  }, [quantityRange]);

  const {
    data: quantitySummary,
    isLoading: quantityLoading,
    error: quantityError,
  } = useCustomerQuantitySummary(customer.id, quantityParams);

  const selectQuantityPreset = (
    preset: "all" | "today" | "yesterday",
  ) => {
    setQuantityPreset(preset);

    if (preset === "all") {
      setQuantityRange(undefined);
      return;
    }

    const date = getNairobiDate(
      preset === "today" ? 0 : -1,
    );

    setQuantityRange({
      from: date,
      to: date,
    });
  };

  const totalQuantity = new Intl.NumberFormat("en-KE").format(
    quantitySummary?.netQuantity ?? 0,
  );

  return (
    <div className="space-y-6">
      {/* Quantity date filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={quantityPreset === "all" ? "default" : "outline"}
            onClick={() => selectQuantityPreset("all")}
          >
            All Time
          </Button>

          <Button
            type="button"
            size="sm"
            variant={quantityPreset === "today" ? "default" : "outline"}
            onClick={() => selectQuantityPreset("today")}
          >
            Today
          </Button>

          <Button
            type="button"
            size="sm"
            variant={quantityPreset === "yesterday" ? "default" : "outline"}
            onClick={() => selectQuantityPreset("yesterday")}
          >
            Yesterday
          </Button>
        </div>

        <DateRangeFilter
          value={quantityRange}
          showPresets={false}
          placeholder="Custom range"
          onChange={(range) => {
            setQuantityRange(range);
            setQuantityPreset(range ? "custom" : "all");
          }}
        />
      </div>

      {/* Customer summary cards */}
      <StatCardGrid className="lg:grid-cols-4">
        <StatCard
          title="Total orders"
          value={customer.totalOrders}
          icon={ShoppingCart}
          tone="primary"
        />

        <StatCard
          title="Total Quantity"
          value={
            quantityLoading
              ? "Loading..."
              : quantityError
                ? "—"
                : totalQuantity
          }
          icon={ShoppingCart}
          tone="success"
        />

        <StatCard
          title="Customer since"
          value={formatDate(customer.createdAt)}
          icon={isBusiness ? Building2 : User}
          tone="default"
        />

        <StatCard
          title="Last order"
          value={
            customer.lastOrderAt
              ? formatDate(customer.lastOrderAt)
              : "Never"
          }
          icon={ShoppingCart}
          tone="default"
        />
      </StatCardGrid>

      {/* Customer information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DetailSection
            title="Customer information"
            description={
              isBusiness
                ? "Business account details"
                : "Individual account details"
            }
            actions={
              <div className="flex gap-2">
                <PermissionGuard permission={PERMISSIONS.CUSTOMER_UPDATE}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onEdit}
                  >
                    <Pencil className="size-4" />
                    Edit
                  </Button>
                </PermissionGuard>

                <PermissionGuard permission={PERMISSIONS.CUSTOMER_DELETE}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={onDelete}
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </PermissionGuard>
              </div>
            }
          >
            <DetailList
              columns={2}
              items={[
                {
                  label: "Name",
                  value: customer.name,
                },
                {
                  label: "Type",
                  value: (
                    <Badge variant={isBusiness ? "default" : "secondary"}>
                      {isBusiness ? "Business" : "Individual"}
                    </Badge>
                  ),
                },
                {
                  label: "Email",
                  value: customer.email ? (
                    <a
                      className="hover:text-primary inline-flex items-center gap-1.5"
                      href={`mailto:${customer.email}`}
                    >
                      <Mail className="size-3.5" />
                      {customer.email}
                    </a>
                  ) : (
                    "—"
                  ),
                },
                {
                  label: "Phone",
                  value: customer.phone ? (
                    <a
                      className="hover:text-primary inline-flex items-center gap-1.5"
                      href={`tel:${customer.phone}`}
                    >
                      <Phone className="size-3.5" />
                      {customer.phone}
                    </a>
                  ) : (
                    "—"
                  ),
                },
                {
                  label: "Address",
                  value: customer.address ? (
                    <span className="inline-flex items-start gap-1.5">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" />
                      {[customer.address, customer.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  ) : (
                    "—"
                  ),
                  span: 2,
                },
                {
                  label: "Status",
                  value: <StatusBadge status={customer.status} />,
                },
                {
                  label: "Last updated",
                  value: formatDate(customer.updatedAt),
                },
                {
                  label: "Notes",
                  value: customer.notes,
                  span: 2,
                },
              ]}
            />
          </DetailSection>
        </div>
      </div>

      {/* Customer activity */}
      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>
            Stock outs, deliveries, reservations and payments for this customer
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="history">
            <TabsList>
              <TabsTrigger value="history">
                History
              </TabsTrigger>

              <TabsTrigger value="deliveries">
                Deliveries
              </TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="mt-4">
              <CustomerHistory
                customerId={customer.id}
                limit={10}
              />
            </TabsContent>

            <TabsContent value="deliveries" className="mt-4">
              <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-10 text-center text-sm">
                <p>
                  Deliveries are tracked in the Deliveries module.
                </p>

                <Button
                  asChild
                  variant="outline"
                  size="sm"
                >
                  <Link
                    href={`/deliveries?search=${encodeURIComponent(customer.name)}`}
                  >
                    Open deliveries
                  </Link>
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}