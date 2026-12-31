"use client";

import { useState } from "react";
import { CheckCircle2, Clock, FileText, PenLine, Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { FilterBar } from "@/components/shared/filter-bar";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions } from "@/components/shared/row-actions";
import { ErrorState } from "@/components/shared/error-state";
import { useApiQuery } from "@/hooks/use-api";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import type { Invoice } from "@/features/deliveries/components/pod-editor";
import { matchesInvoiceDate, type InvoiceDateFilter } from "@/features/deliveries/invoice-filters";
import { usePermissions } from "@/hooks/use-permissions";
import { PERMISSIONS } from "@/lib/permissions";
import { formatQuantity } from "@/lib/formatters";

const customerName = (row: Invoice) => row.stockOut.customer?.fullName || row.stockOut.cashCustomerName || "Cash customer";
const invoiceStatus = (row: Invoice) => row.pod ? "submitted" : row.readyAt ? "ready_for_signature" : "waiting_for_delivery";
const quantity = (row: Invoice) => row.totalQuantity ?? row.stockOut.items.reduce((sum, item) => sum + item.quantity, 0);

export default function Page() {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<InvoiceDateFilter>("all");
  const [customer, setCustomer] = useState("all");
  const [status, setStatus] = useState("all");
  const query = useApiQuery(
    ["pod", "invoices"],
    async () => unwrap(await apiClient.get<ApiResponse<Invoice[]>>("/pod")),
    { refetchInterval: 60000 }
  );

  const customers = [...new Map((query.data ?? []).map(row => [
    row.customerKey ?? "", customerName(row),
  ])).entries()].filter(([key]) => key).sort((a, b) => a[1].localeCompare(b[1]));
  const matching = (query.data ?? []).filter(row =>
    (customer === "all" || row.customerKey === customer) &&
    matchesInvoiceDate(row.stockOutDates ?? [], dateFilter) &&
    [row.referenceNumber, row.stockOut.invoiceNumber, row.stockOut.customer?.fullName, row.stockOut.cashCustomerName, row.invoiceOfficer?.fullName]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  );
  const rows = matching.filter(row => status === "all" || invoiceStatus(row) === status);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / limit)));
  const waiting = matching.filter(row => invoiceStatus(row) === "waiting_for_delivery").length;
  const ready = matching.filter(row => invoiceStatus(row) === "ready_for_signature").length;
  const submitted = matching.filter(row => invoiceStatus(row) === "submitted").length;
  const columns: ColumnDef<Invoice>[] = [
    { key: "customer", header: "Customer", accessor: customerName, cell: customerName, sortable: true, className: "font-medium" },
    { key: "invoice", header: "Invoice", cell: row => row.stockOut.invoiceNumber || row.referenceNumber },
    { key: "officer", header: "Officer", cell: row => row.invoiceOfficer?.fullName || "Not assigned" },
    { key: "quantity", header: "Qty", align: "right", cell: row => formatQuantity(quantity(row)) },
    { key: "delivered", header: "Delivered", align: "right", cell: row => formatQuantity(row.deliveredQuantity ?? 0) },
    { key: "status", header: "Status", headerClassName: "w-36", cell: row => <StatusBadge status={invoiceStatus(row)} label={row.pod ? "Submitted" : row.readyAt ? "Ready for Signature" : "Waiting for Delivery"} /> },
    { key: "actions", header: "Actions", align: "center", headerClassName: "w-20", cell: row => <InlineActions actions={[{ label: "View invoice", icon: Eye, href: "/deliveries/invoices/" + row.id }]} /> },
  ];

  return (
    <div className="container-page flex min-w-0 flex-col gap-6">
      <PageHeader title="My Invoices" description={hasPermission(PERMISSIONS.POD_MANAGE) ? "Track deliveries, assign invoice officers and review signed invoices." : "Review assigned invoices and collect proof of delivery."} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard title="Total invoices" value={matching.length} icon={FileText} tone="primary" loading={query.isLoading} compact />
        <StatCard title="Waiting for delivery" value={waiting} icon={Clock} tone="warning" loading={query.isLoading} compact />
        <StatCard title="Ready for signature" value={ready} icon={PenLine} tone="info" loading={query.isLoading} compact />
        <StatCard title="Submitted" value={submitted} icon={CheckCircle2} tone="success" loading={query.isLoading} compact />
      </div>
      <Card className="gap-4 py-4">
        <CardContent className="space-y-4">
          <FilterBar activeCount={Number(!!search) + Number(dateFilter !== "all") + Number(customer !== "all") + Number(status !== "all")}
            onReset={() => { setDateFilter("all"); setCustomer("all"); setSearch(""); setStatus("all"); setPage(1); }}>
            <SearchInput value={search} onChange={value => { setSearch(value); setPage(1); }} placeholder="Search invoice, customer or officer..." ariaLabel="Search invoices" />
            <Select value={dateFilter} onValueChange={value => { setDateFilter(value as InvoiceDateFilter); setPage(1); }}>
              <SelectTrigger aria-label="Filter invoices by Stock Out date" className="min-w-32"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All time</SelectItem><SelectItem value="today">Today</SelectItem><SelectItem value="yesterday">Yesterday</SelectItem></SelectContent>
            </Select>
            <Select value={customer} onValueChange={value => { setCustomer(value); setPage(1); }}>
              <SelectTrigger aria-label="Filter invoices by customer" className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All customers</SelectItem>{customers.map(([key, name]) => <SelectItem key={key} value={key}>{name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={status} onValueChange={value => { setStatus(value); setPage(1); }}>
              <SelectTrigger aria-label="Filter invoices by status" className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="waiting_for_delivery">Waiting for delivery</SelectItem>
                <SelectItem value="ready_for_signature">Ready for signature</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
              </SelectContent>
            </Select>
          </FilterBar>
          {query.error ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : (
            <DataTable tableClassName="invoice-record-table" columns={columns} data={rows.slice((currentPage - 1) * limit, currentPage * limit)}
              rowKey={row => row.id} isLoading={query.isLoading} emptyTitle="No invoices found"
              emptyDescription="No invoices match the current filters." onRowClick={row => router.push("/deliveries/invoices/" + row.id)} />
          )}
          <Pagination page={currentPage} totalPages={Math.max(1, Math.ceil(rows.length / limit))} total={rows.length} limit={limit}
            onPageChange={setPage} onLimitChange={value => { setLimit(value); setPage(1); }} itemName="invoices" />
        </CardContent>
      </Card>
    </div>
  );
}
