"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSalesReport, type Order } from "@/features/sales/api";
import { usePermissions } from "@/hooks/use-permissions";

const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi" });
const selectClass = "bg-background h-9 w-full rounded-md border px-2 text-sm";
const sum = (orders: Order[]) => orders.reduce((total, o) => total + o.quantity, 0);

function range(period: string) {
  const today = day.format(new Date());
  const date = new Date(today);
  if (period === "Yesterday") date.setUTCDate(date.getUTCDate() - 1);
  if (period === "This week") date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  if (period === "This month") date.setUTCDate(1);
  const from = day.format(date);
  return { from, to: period === "Yesterday" ? from : today, period };
}

export default function SalesReport() {
  return <Suspense fallback={<p>Loading Sales...</p>}><SalesSummary /></Suspense>;
}

function SalesSummary() {
  const params = useSearchParams();
  const { hasPermission } = usePermissions();
  const [dates, setDates] = useState(() => range("Today"));
  const [warehouse, setWarehouse] = useState("");
  const [person, setPerson] = useState(params.get("person") ?? "");
  const { from, to, period } = dates.period === "Custom" ? dates : range(dates.period);
  const report = useSalesReport(from, to, warehouse);
  const { orders = [], warehouses = [], members = [] } = report.data ?? {};
  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    const id = order.salesId ?? "unassigned";
    const group = groups.get(id) ?? [];
    group.push(order);
    groups.set(id, group);
  }
  const people = [...members, { id: "unassigned", name: "Not assigned" }];
  const rows = people.filter(m => !person || m.id === person)
    .map(m => ({ ...m, orders: groups.get(m.id) ?? [] }))
    .filter(m => m.orders.length || person)
    .sort((a, b) => b.orders.length - a.orders.length);
  const visible = person ? groups.get(person) ?? [] : orders;

  return (
    <div className="space-y-5">
      <PageHeader title="Sales Report" description="Customer orders by issue date in Nairobi time. Select a name to see orders." />
      <div className="bg-card grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2 xl:grid-cols-5">
        <label className="grid gap-1.5">Period
          <select className={selectClass} value={period} onChange={e => setDates(e.target.value === "Custom" ? { from, to, period: "Custom" } : range(e.target.value))}>
            {["Today", "Yesterday", "This week", "This month", "Custom"].map(p => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5">From<Input type="date" value={from} onChange={e => setDates({ to, from: e.target.value, period: "Custom" })} /></label>
        <label className="grid gap-1.5">To<Input type="date" value={to} onChange={e => setDates({ from, to: e.target.value, period: "Custom" })} /></label>
        <label className="grid gap-1.5">Sales
          <select className={selectClass} value={person} onChange={e => setPerson(e.target.value)}>
            <option value="">All Sales</option>
            {people.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5">Warehouse
          <select className={selectClass} value={warehouse} onChange={e => setWarehouse(e.target.value)}>
            <option value="">All warehouses</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </label>
      </div>
      {!from || !to || from > to ? <p role="alert">Choose a valid date range.</p>
        : report.isError ? <Button variant="outline" onClick={() => report.refetch()}>Unable to load report. Retry</Button>
        : report.isLoading ? <p>Loading Sales...</p> : (
          <section className="bg-card divide-y overflow-hidden rounded-xl border text-sm shadow-sm">
            <div className="flex flex-wrap items-center gap-5 p-5">
              <span>Orders <strong className="ml-2 text-xl">{visible.length}</strong></span>
              <span>Quantity <strong className="ml-2 text-xl">{sum(visible)}</strong></span>
              {person && <Button size="sm" variant="outline" className="ml-auto" onClick={() => setPerson("")}>All Sales</Button>}
            </div>
            <div className="bg-muted/50 text-muted-foreground grid grid-cols-[1fr_5rem_5rem] px-5 py-3 text-right text-xs font-medium">
              <span className="text-left">Sales</span><span>Orders</span><span>Quantity</span>
            </div>
            {!visible.length && <p className="text-muted-foreground p-6 text-center">No orders in this period.</p>}
            {rows.map(m => (
              <details key={m.id} open={!!person}>
                <summary className="hover:bg-muted/40 grid cursor-pointer grid-cols-[1fr_5rem_5rem] px-5 py-4 text-right tabular-nums">
                  <span className="text-primary text-left font-medium">{m.name}</span><span>{m.orders.length}</span><span>{sum(m.orders)}</span>
                </summary>
                {m.orders.map(o => (
                  <div key={o.id} className="bg-muted/30 flex flex-wrap items-center gap-3 border-t px-5 py-3">
                    <span className="text-muted-foreground">{day.format(new Date(o.date))}</span>
                    {hasPermission("stock_out.read") ? <Link className="text-primary underline" href={`/stock-out/${o.id}`}>{o.reference}</Link> : o.reference}
                    {o.invoiceNumber && <span className="text-muted-foreground break-all">Invoice: {o.invoiceNumber}</span>}
                    <span>{o.customer}</span><strong className="ml-auto">{o.quantity}</strong>
                  </div>
                ))}
              </details>
            ))}
          </section>
        )}
    </div>
  );
}
