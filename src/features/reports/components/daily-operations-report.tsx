
"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoader } from "@/components/shared/page-loader";
import { useApiQuery } from "@/hooks/use-api";
import { useAuth } from "@/providers/auth-provider";
import { PERMISSIONS } from "@/lib/permissions";
import { formatDate } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { reportsService } from "@/services/reports.service";
import type {
  DailyOperation,
  DailyOperationsResult,
} from "@/features/reports/types/report.types";

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Nairobi",
  dateStyle: "short",
});

const displayTime = new Intl.DateTimeFormat("en-KE", {
  timeZone: "Africa/Nairobi",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const displayDate = new Intl.DateTimeFormat("en-KE", {
  timeZone: "Africa/Nairobi",
  dateStyle: "long",
});

const sections = [
  ["stockOut", "Stock Out Activity"],
  ["transfers", "Transfer Activity"],
] as const;

const metrics = [
  ["customers", "Customers Served", "Registered customers"],
  ["stockOut", "Total Stock Out", "Units issued"],
  ["transfers", "Transfers", "Receipts and dispatches"],
] as const;

const labels: Record<string, string> = {
  CUSTOMER: "Customer Order",
  CASH_CUSTOMER: "Cash Customer",
  SAMPLE: "Gift / Sample",
  ON_DELIVERY: "On Delivery",
  DELIVERED: "Delivered",
  NOT_DELIVERED: "Not Delivered",
};

const label = (value?: string | null) =>
  value
    ? labels[value] ??
      value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (char) =>
        char.toUpperCase()
      )
    : "?";

const total = (row: DailyOperation) =>
  row.items.reduce((sum, item) => sum + item.quantity, 0);

const number = (value: number) => formatNumber(value);

type Customer = DailyOperationsResult["customers"][number];
type Detail = { customer: Customer } | { row: DailyOperation };

function productDetails(item: DailyOperation["items"][number]) {
  return [
    `${item.product.name} ? ${number(item.quantity)} ${item.product.unit}`,
    item.expected != null &&
      `Expected / system ${number(item.expected)}`,
    !!item.damaged && `Damaged ${number(item.damaged)}`,
    !!item.missing && `Missing ${number(item.missing)}`,
    item.difference != null &&
      `Difference ${number(item.difference)}`,
    item.note,
  ]
    .filter(Boolean)
    .join(" ? ");
}

function DataSection<T>({
  title,
  rows,
  render,
}: {
  title: string;
  rows: T[];
  render: (visible: T[], printable: boolean) => ReactNode;
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const currentPage = Math.min(page, totalPages);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {number(rows.length)} records found
          </p>
        </div>
      </div>

      <div className="p-3 sm:p-5">
        {rows.length ? (
          <>
            <div className="print:hidden">
              <div className="overflow-x-auto">
                {render(
                  rows.slice(
                    (currentPage - 1) * limit,
                    currentPage * limit
                  ),
                  false
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  total={rows.length}
                  limit={limit}
                  onPageChange={setPage}
                  onLimitChange={(value) => {
                    setLimit(value);
                    setPage(1);
                  }}
                  itemName="records"
                />
              </div>
            </div>

            <div className="hidden print:block">
              {render(rows, true)}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-5 w-5"
              >
                <path
                  d="M8 7h8M8 12h8M8 17h5"
                  strokeLinecap="round"
                />
                <rect
                  x="4"
                  y="3"
                  width="16"
                  height="18"
                  rx="2"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-700">
              No matching records
            </p>
            <p className="mt-1 text-xs text-slate-500">
              There are no records available for this section.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export function DailyOperationsReport() {
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);

  const canExport = useAuth().hasPermission(PERMISSIONS.REPORT_EXPORT);

  const query = useApiQuery(
    ["reports", "daily-operations", date],
    () => reportsService.dailyOperations(date || undefined)
  );

  const report = query.data;
  const selected = date || report?.date || "";
  const term = search.trim().toLocaleLowerCase();

  const matches = (...values: (string | null | undefined)[]) =>
    !term ||
    values.some((value) => value?.toLocaleLowerCase().includes(term));

  const customers =
    report?.customers.filter((row) =>
      matches(
        row.name,
        ...row.products.map((item) => item.name),
        ...row.orders.map((order) => order.reference)
      )
    ) ?? [];

  const groups = sections.map(([key, title]) => ({
    key,
    title,
    rows:
      report?.[key].filter((row) =>
        matches(
          row.reference,
          label(row.type),
          row.actor,
          row.context,
          ...row.items.map((item) => item.product.name)
        )
      ) ?? [],
  }));

  const exportRows = [
    ...customers.map((row) => ({
      section: "Customer Activity",
      reference: row.name,
      date: "",
      quantity: row.total,
      detail: row.products
        .map((item) => `${item.name}: ${number(item.quantity)}`)
        .join(", "),
    })),
    ...groups
      .filter((group) => group.key !== "transfers")
      .flatMap((group) =>
        group.rows.map((row) => ({
          section: row.type.startsWith("TRANSFER_")
            ? "Transfers"
            : group.title,
          reference: row.reference,
          date: displayTime.format(new Date(row.date)),
          quantity: total(row),
          detail: [
            label(row.type),
            row.actor,
            row.context,
            ...row.items.map(productDetails),
          ]
            .filter(Boolean)
            .join(" | "),
        }))
      ),
  ];

  function chooseDate(value: string) {
    setDate(value);
    setDetail(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-8">
      <PageHeader
        title="Daily Operations Report"
        backHref="/reports"
        backLabel="All reports"
      />

      {/* Report Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 print:hidden">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Report Filters
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a date and search through daily operations.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full space-y-1.5 sm:w-auto">
            <Label
              htmlFor="operations-date"
              className="text-xs font-medium text-slate-600"
            >
              Report Date
            </Label>
            <Input
              id="operations-date"
              type="date"
              value={selected}
              onChange={(event) => {
                if (event.target.value) {
                  chooseDate(event.target.value);
                }
              }}
              className="h-10 w-full sm:w-48"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-10"
              onClick={() => chooseDate(dayFormat.format(new Date()))}
            >
              Today
            </Button>
            <Button
              variant="outline"
              className="h-10"
              onClick={() =>
                chooseDate(
                  dayFormat.format(new Date(Date.now() - 86400000))
                )
              }
            >
              Yesterday
            </Button>
          </div>

          <div className="w-full space-y-1.5 sm:ml-auto sm:w-72">
            <Label
              htmlFor="operations-search"
              className="text-xs font-medium text-slate-600"
            >
              Search Activity
            </Label>
            <Input
              id="operations-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Customer, product or reference..."
              className="h-10"
            />
          </div>
        </div>
      </section>

      {query.isLoading && (
        <PageLoader label="Loading daily operations..." />
      )}

      {query.error && (
        <ErrorState
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      )}

      {report && (
        <PdfPreview
          title="Daily Operations Report"
          fileName={`daily-operations-${selected}`}
          meta={[
            { label: "Report date", value: formatDate(selected) },
            ...(term
              ? [{ label: "Search", value: search.trim() }]
              : []),
          ]}
          summary={metrics.map(([key, name, unit]) => ({
            label: name,
            value: `${number(report.summary[key])} ? ${unit}`,
          }))}
          columns={
            canExport
              ? [
                  { key: "section", header: "Activity" },
                  {
                    key: "reference",
                    header: "Reference / customer",
                  },
                  { key: "date", header: "Date and time" },
                  { key: "quantity", header: "Total qty" },
                  { key: "detail", header: "Details" },
                ]
              : undefined
          }
          rows={exportRows}
        >
          <div className="space-y-6">
            {/* Summary Cards */}
            <section className="space-y-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                  Daily Overview
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Summary of the selected day&apos;s operations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {metrics.map(([key, title, unit], index) => (
                  <Card
                    key={key}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white py-0 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 pt-4 pb-1">
                      <CardTitle className="text-sm font-medium text-slate-600">
                        {title}
                      </CardTitle>

                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                          index === 0
                            ? "bg-blue-50 text-blue-600"
                            : index === 1
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-violet-50 text-violet-600"
                        }`}
                      >
                        {index === 0 ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-5 w-5"
                          >
                            <path
                              d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6m3-3h-6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : index === 1 ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-5 w-5"
                          >
                            <path
                              d="M12 3v18m7-14H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-5 w-5"
                          >
                            <path
                              d="M4 7h16M4 12h16M4 17h16M8 4v16m8-16v16"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    </CardHeader>

                    <CardContent className="px-4 pt-2 pb-4">
                      <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {number(report.summary[key])}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {unit}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Customer Activity */}
            <DataSection
              key={selected + term + "customers"}
              title="Customer Activity"
              rows={customers}
              render={(rows, printable) => (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Customer
                      </TableHead>
                      <TableHead className="h-11 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Total Qty
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {rows.map((customer) => (
                      <TableRow
                        key={customer.id}
                        onClick={
                          printable
                            ? undefined
                            : () => setDetail({ customer })
                        }
                        className={
                          printable
                            ? undefined
                            : "cursor-pointer transition-colors hover:bg-blue-50/50"
                        }
                      >
                        <TableCell className="py-4">
                          {printable ? (
                            <span className="font-medium text-slate-800">
                              {customer.name}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="text-left font-semibold text-blue-700 transition-colors hover:text-blue-900 hover:underline"
                              onClick={(event) => {
                                event.stopPropagation();
                                setDetail({ customer });
                              }}
                            >
                              {customer.name}
                            </button>
                          )}
                        </TableCell>

                        <TableCell className="py-4 text-right font-semibold tabular-nums text-slate-800">
                          {number(customer.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            />

            {/* Stock Out and Transfer Activity */}
            <div className="space-y-5">
              {groups.map((group) => (
                <DataSection
                  key={selected + term + group.key}
                  title={group.title}
                  rows={group.rows}
                  render={(rows, printable) => (
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50 hover:bg-slate-50">
                          {[
                            // "Reference",
                            "Date and time",
                            "Customer",
                            "Products",
                            "Qty",
                            "Status",
                            "Recorded by",
                          ].map((title) => (
                            <TableHead
                              key={title}
                              className="h-11 whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500"
                            >
                              {title}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {rows.map((row) => (
                          <TableRow
                            key={row.id}
                            className="transition-colors hover:bg-slate-50"
                          >
                            {/* <TableCell className="py-3">
                              {printable ? (
                                <span className="font-medium text-slate-800">
                                  {row.reference}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="whitespace-nowrap font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                                  onClick={() => setDetail({ row })}
                                >
                                  {row.reference}
                                </button>
                              )}
                              </TableCell> */}
                            <TableCell className="whitespace-nowrap py-3 text-sm text-slate-600">
                              {displayTime.format(new Date(row.date))}
                            </TableCell>

                            <TableCell className="py-3">
                              <span className="font-medium text-slate-700">
                                {label(row.type)}
                              </span>
                              {row.context && (
                                <span className="mt-1 block max-w-48 text-xs text-slate-500">
                                  {row.context}
                                </span>
                              )}
                            </TableCell>

                              <TableCell className="min-w-40 whitespace-normal py-3 text-sm text-slate-600">
                                {row.items
                                  .map((item) => item.product.name)
                                  .join(", ")}
                              </TableCell>

                              <TableCell className="py-3 text-right font-semibold tabular-nums text-slate-800">
                                {number(total(row))}
                              </TableCell>

                            <TableCell className="py-3">
                              <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                {label(row.status)}
                              </span>
                            </TableCell>

                            <TableCell className="py-3 text-sm text-slate-600">
                              {row.actor ?? "?"}
                            </TableCell>



                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                />
              ))}
            </div>
          </div>
        </PdfPreview>
      )}

      {/* Details Dialog */}
      <Dialog
        open={!!detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-xl sm:max-w-3xl">
          {detail &&
            ("customer" in detail ? (
              <CustomerDetail
                customer={detail.customer}
                date={selected}
              />
            ) : (
              <OperationDetail row={detail.row} />
            ))}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CustomerDetail({
  customer,
  date,
}: {
  customer: Customer;
  date: string;
}) {
  return (
    <div className="space-y-5">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
          Customer Details
        </DialogTitle>
        <DialogDescription>
          {customer.name} · {formatDate(date)} · Total quantity taken{" "}
          {number(customer.total)} units
        </DialogDescription>
      </DialogHeader>

      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-800">
            Product Breakdown
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Total quantity by product
          </p>
        </div>

        <div className="p-3 sm:p-4">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Product Name
                </TableHead>
                <TableHead className="text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Quantity
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {customer.products.map((item) => (
                <TableRow key={item.name}>
                  <TableCell className="font-medium text-slate-700">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-slate-700">
                    {number(item.quantity)}
                  </TableCell>
                </TableRow>
              ))}

              <TableRow className="bg-slate-50 font-bold hover:bg-slate-50">
                <TableCell className="text-slate-900">
                  Total
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-900">
                  {number(customer.total)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Delivery Information
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Delivery details for each customer order.
          </p>
        </div>

        {customer.orders.map((order) => (
          <div
            key={order.id}
            className="rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-sm"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Link
                className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                href={`/stock-out/${encodeURIComponent(order.id)}`}
              >
                {order.reference}
              </Link>

              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                Customer Order
              </span>
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-3 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Delivery Staff
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {order.staff ?? "Not Assigned"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Delivery Status
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {order.status
                    ? label(order.status)
                    : "No delivery record"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Delivery Date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {order.deliveredAt
                    ? displayDate.format(new Date(order.deliveredAt))
                    : "?"}
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function OperationDetail({ row }: { row: DailyOperation }) {
  return (
    <div className="space-y-5">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
          {row.reference}
        </DialogTitle>
        <DialogDescription>
          {label(row.type)} · {displayTime.format(new Date(row.date))}
        </DialogDescription>
      </DialogHeader>

      <section className="rounded-xl border border-slate-200 p-4">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">
          Operation Information
        </h3>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Recorded by
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-800">
              {row.actor ?? "?"}
            </dd>
          </div>

          {row.status && (
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Status
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {label(row.status)}
              </dd>
            </div>
          )}

          {row.context && (
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Details
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {row.context}
              </dd>
            </div>
          )}

          {row.reviewer && (
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Reviewed / approved by
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {row.reviewer}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Products
          </h3>
        </div>

        <ul className="divide-y divide-slate-100 text-sm">
          {row.items.map((item) => (
            <li
              key={item.product.id}
              className="px-4 py-3 text-slate-700"
            >
              {productDetails(item)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
