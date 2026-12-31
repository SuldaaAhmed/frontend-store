"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePermissions } from "@/hooks/use-permissions";
import { useSalesReport, useSales, useSaveSales, type Member } from "@/features/sales/api";

const blank: Member = { id: "", name: "", phone: "", note: "", isActive: true };

export default function SalesPage() {
  const { hasPermission } = usePermissions();
  const members = useSales();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Nairobi" }).format(new Date());
  const daily = useSalesReport(today, today, "", hasPermission("reports.read"));
  const counts = new Map<string, number>();
  for (const order of daily.data?.orders ?? []) {
    if (order.salesId) counts.set(order.salesId, (counts.get(order.salesId) ?? 0) + 1);
  }
  const [draft, setDraft] = useState<Member | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const save = useSaveSales(() => setDraft(null));
  const rows = members.data?.filter(m =>
    (!status || m.isActive === (status === "active")) &&
    [m.name, m.phone].some(value => (value ?? "").toLowerCase().includes(search.trim().toLowerCase())));

  return (
    <div className="space-y-6">
      <PageHeader title="Sales" description="Manage the people who bring in customer orders." actions={
        <div className="flex gap-2">
          {hasPermission("reports.read") && <Button asChild variant="outline"><Link href="/reports/sales">Sales Report</Link></Button>}
          {hasPermission("sales.create") && <Button onClick={() => setDraft(blank)}><Plus />Add Sales</Button>}
        </div>
      } />
      <section className="bg-card divide-y rounded-xl border shadow-sm">
        <div className="flex flex-wrap gap-3 p-4">
          <Input className="max-w-sm" aria-label="Search Sales" placeholder="Search name or phone" value={search} onChange={e => setSearch(e.target.value)} />
          <select aria-label="Filter status" className="bg-background rounded-md border px-3 py-2 text-sm" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
        </div>
        {members.isError ? <Button variant="ghost" onClick={() => members.refetch()}>Unable to load Sales. Retry</Button>
          : !rows?.length && <p className="text-muted-foreground p-8 text-center text-sm">{members.isLoading ? "Loading Sales..." : "No Sales records found."}</p>}
        {rows?.map(m => (
          <div key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
            <div className="min-w-32 flex-1 break-words">
              <p className="font-medium">{m.name}</p>
              <p className="text-muted-foreground">{m.phone}</p>
              {m.note && <p className="text-muted-foreground mt-1 text-xs">{m.note}</p>}
            </div>
            {daily.data && (
              <Link className="text-primary text-xs hover:underline" href={`/reports/sales?person=${encodeURIComponent(m.id)}`}>
                Orders today <strong className="ml-1 tabular-nums">{counts.get(m.id) ?? 0}</strong>
              </Link>
            )}
            <span className={m.isActive ? "rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-700 dark:text-emerald-400" : "bg-muted rounded-full px-3 py-1 text-xs"}>
              {m.isActive ? "Active" : "Inactive"}
            </span>
            {hasPermission("sales.update") && <Button variant="ghost" size="sm" onClick={() => setDraft(m)}><Pencil />Edit</Button>}
          </div>
        ))}
      </section>
      <Dialog open={!!draft} onOpenChange={open => { if (!open && !save.isPending) setDraft(null); }}>
        <DialogContent className="form-dialog">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Edit Sales" : "Add Sales"}</DialogTitle>
            <DialogDescription>Only active people can be selected for new orders.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form className="text-sm" onSubmit={e => { e.preventDefault(); save.mutate(draft); }}>
              <div className="space-y-4">
              <label className="grid gap-2">Full name *
                <Input required maxLength={120} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
              </label>
              <label className="grid gap-2">Phone
                <Input type="tel" maxLength={40} value={draft.phone ?? ""} onChange={e => setDraft({ ...draft, phone: e.target.value })} />
              </label>
              <label className="grid gap-2">Notes
                <textarea className="bg-background rounded-md border p-3" maxLength={500} value={draft.note ?? ""} onChange={e => setDraft({ ...draft, note: e.target.value })} />
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={draft.isActive} onChange={e => setDraft({ ...draft, isActive: e.target.checked })} />Active
              </label>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" disabled={save.isPending} onClick={() => setDraft(null)}>Cancel</Button>
                <Button disabled={save.isPending || !draft.name.trim()}>{save.isPending ? "Saving..." : "Save Sales"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
