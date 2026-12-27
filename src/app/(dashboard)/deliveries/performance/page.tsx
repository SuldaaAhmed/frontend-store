"use client";

import Link from "next/link";
import { useState } from "react";
import { startOfWeek, startOfYear } from "date-fns";
import { ArrowRight, Clock, Phone, Users, Truck, CircleCheck, Percent } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { ErrorState } from "@/components/shared/error-state";
import { PermissionDenied, PermissionGuard } from "@/components/shared/permission-guard";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/use-api";
import { useDateRange } from "@/hooks/use-date-range";
import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { PERMISSIONS } from "@/lib/permissions";
import type { ApiResponse } from "@/types/api.types";

type Staff = {
  id: string;
  name: string;
  phone: string;
  status: "ACTIVE" | "INACTIVE";
  total: number;
  delivered: number;
  failed: number;
  ongoing: number;
  averageMinutes: number | null;
};

function rate({ delivered, failed }: Pick<Staff, "delivered" | "failed">) {
  return delivered + failed ? 100 * delivered / (delivered + failed) : null;
}

function percent(value: number | null) {
  return value === null ? "No data" : value.toFixed(1) + "%";
}

function StaffCard({ person, from, to }: { person: Staff; from?: string; to?: string }) {
  const query = new URLSearchParams({ deliveryStaffId: person.id });
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  const score = rate(person);
  const color = score === null ? "bg-muted" : score >= 90 ? "bg-emerald-500" :
    score >= 75 ? "bg-blue-500" : score >= 50 ? "bg-amber-500" : "bg-red-500";
  const active = person.status === "ACTIVE";
  const minutes = person.averageMinutes;
  return (
    <Card className="min-w-0 gap-4 p-5 text-sm tabular-nums">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
          {person.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-semibold">{person.name}</h2>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Phone className="size-3" />{person.phone}</p>
        </div>
        <span className={active ? "text-xs text-emerald-700 dark:text-emerald-400" : "text-xs text-muted-foreground"}>
          {active ? "Active" : "Inactive"}
        </span>
      </div>
      <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-y py-4 [&_dd]:text-right [&_dd]:font-semibold">
        <dt>Total deliveries</dt><dd>{person.total}</dd>
        <dt>Delivered</dt><dd className="text-emerald-700 dark:text-emerald-400">{person.delivered}</dd>
        <dt>Failed</dt><dd className="text-destructive">{person.failed}</dd>
        <dt>On delivery</dt><dd className="text-amber-700 dark:text-amber-400">{person.ongoing}</dd>
      </dl>
      <div>
        <div className="flex justify-between">Success rate<strong>{percent(score)}</strong></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div className={"h-full rounded-full " + color} style={{ width: (score ?? 0) + "%" }} />
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="size-4" />Average delivery time
        <strong className="ml-auto text-foreground">{minutes === null ? "—" : minutes < 1 ? "< 1 min" : Math.round(minutes) + " min"}</strong>
      </div>
      <Button variant="outline" asChild>
        <Link href={"/deliveries?" + query.toString()}>View Delivery History <ArrowRight className="size-4" /></Link>
      </Button>
    </Card>
  );
}

export default function PerformancePage() {
  return (
    <PermissionGuard permission={[PERMISSIONS.DELIVERY_VIEW, PERMISSIONS.DELIVERY_STAFF_VIEW]} mode="all" fallback={<PermissionDenied />}>
      <Performance />
    </PermissionGuard>
  );
}

function Performance() {
  const dates = useDateRange();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const params = { startDate: dates.from, endDate: dates.to };
  const { data, error, isLoading, refetch } = useApiQuery(["deliveries", "performance", params],
    async () => unwrap(await apiClient.get<ApiResponse<Staff[]>>(API_ENDPOINTS.DELIVERIES.LIST + "/performance", { params })),
    { staleTime: 0, refetchInterval: 60000 });
  const term = search.trim().toLowerCase();
  const staff = (data ?? []).filter(p => (status === "all" || p.status === status) &&
    (p.name.toLowerCase().includes(term) || p.phone.includes(term)));
  const totals = staff.reduce((sum, p) => ({
    total: sum.total + p.total, delivered: sum.delivered + p.delivered, failed: sum.failed + p.failed,
  }), { total: 0, delivered: 0, failed: 0 });
  const metrics = [
    ["Total staff", staff.length, Users], ["Total deliveries", totals.total, Truck],
    ["Delivered", totals.delivered, CircleCheck], ["Success rate", percent(rate(totals)), Percent],
  ] as const;
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
      <PageHeader title="Delivery Staff Performance" backHref="/deliveries" backLabel="Deliveries"
        description="Filter by pickup date. Success rate excludes deliveries still on the road." />
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name or phone" />
        <select className="h-9 rounded-md border bg-background px-3 text-sm" aria-label="Staff status"
          value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All staff</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select>
        <DateRangeFilter value={dates.value} onChange={dates.onChange} placeholder="All time" align="end" />
        <Button size="sm" variant="outline" onClick={() => dates.onChange({ from: startOfWeek(new Date(), { weekStartsOn: 1 }), to: new Date() })}>This week</Button>
        <Button size="sm" variant="outline" onClick={() => dates.onChange({ from: startOfYear(new Date()), to: new Date() })}>This year</Button>
        <Button size="sm" variant="ghost" onClick={() => { dates.clear(); setSearch(""); setStatus("all"); }}>Reset</Button>
      </div>
      {isLoading ? <p role="status">Loading staff performance…</p> : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map(([label, value, Icon]) => (
              <Card key={label} className="gap-2 p-4">
                <span className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="size-4 text-primary" />{label}</span>
                <strong className="text-2xl tabular-nums">{value}</strong>
              </Card>
            ))}
          </div>
          {!staff.length && <p role="status">No staff found.</p>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {staff.map(person => <StaffCard key={person.id} person={person} from={dates.from} to={dates.to} />)}
          </div>
        </>
      )}
    </div>
  );
}
