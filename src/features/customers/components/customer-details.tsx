
"use client";

import Link from "next/link";
import { Building2, Mail, MapPin, Pencil, Phone, ShoppingCart, Trash2, User, Wallet } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatCurrency } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Customer } from "@/features/customers/types/customer.types";
import { CustomerAvatar } from "@/features/customers/components/customer-table";
import { CustomerHistory } from "@/features/customers/components/customer-history";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

export interface CustomerDetailsProps {
  customer: Customer;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function CustomerDetails({ customer, onEdit, onDelete }: CustomerDetailsProps) {
  const isBusiness = customer.type === "business";
  const outstandingBalance = customer.outstandingBalance ?? 0;

  return (
    <div className="space-y-6">
      <StatCardGrid className="lg:grid-cols-4">
        <StatCard
          title="Total orders"
          value={customer.totalOrders}
          icon={ShoppingCart}
          tone="primary"
        />

        {/* <StatCard
          title="Outstanding balance"
          value={formatCurrency(outstandingBalance)}
          icon={Wallet}
          tone={outstandingBalance > 0 ? "warning" : "success"}
          hint={outstandingBalance > 0 ? "Awaiting payment" : "Fully settled"}
        /> */}

        <StatCard
          title="Customer since"
          value={formatDate(customer.createdAt)}
          icon={isBusiness ? Building2 : User}
          tone="default"
        />

        <StatCard
          title="Last order"
          value={customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "Never"}
          icon={ShoppingCart}
          tone="default"
        />
      </StatCardGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DetailSection
            title="Customer information"
            description={isBusiness ? "Business account details" : "Individual account details"}
            actions={
              <div className="flex gap-2">
                <PermissionGuard permission={PERMISSIONS.CUSTOMER_UPDATE}>
                  <Button variant="outline" size="sm" onClick={onEdit}>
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
                { label: "Name", value: customer.name },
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
                      {[customer.address, customer.city].filter(Boolean).join(", ")}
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

        {/* <Card className="h-fit">
          <CardHeader>
            <CardTitle>Customer</CardTitle>
            <CardDescription>
              {isBusiness ? "Business account" : "Individual account"}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col items-center gap-3 text-center">
            <CustomerAvatar customer={customer} className="size-16" />

            <div>
              <p className="font-semibold">{customer.name}</p>
              <p className="text-muted-foreground text-xs">
                Customer since {formatDate(customer.createdAt)}
              </p>
            </div>

            <div className="bg-muted/50 flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm">
              <span className="text-muted-foreground">Balance</span>
              <span
                className={
                  outstandingBalance > 0
                    ? "font-semibold text-warning"
                    : "font-semibold text-success"
                }
              >
                {formatCurrency(outstandingBalance)}
              </span>
            </div>

            <Button asChild variant="secondary" size="sm" className="w-full">
              <Link href={`/stock-out/new?customerId=${customer.id}`}>
                <ShoppingCart className="size-4" />
                New stock out
              </Link>
            </Button>
          </CardContent>
        </Card> */}
      </div>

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
              <TabsTrigger value="history">History</TabsTrigger>
              <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="mt-4">
              <CustomerHistory customerId={customer.id} limit={10} />
            </TabsContent>

            <TabsContent value="deliveries" className="mt-4">
              <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-10 text-center text-sm">
                <p>Deliveries are tracked in the Deliveries module.</p>

                <Button asChild variant="outline" size="sm">
                  <Link href={`/deliveries?search=${encodeURIComponent(customer.name)}`}>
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
