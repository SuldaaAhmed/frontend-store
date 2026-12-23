"use client";

import { useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useProductOptions } from "@/features/products/hooks/use-products";
import { useCustomerOptions } from "@/features/customers/hooks/use-customers";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Line = { id: string; productId: string; name: string; quantity: number };
type Props = {
  reservation?:boolean; count?:boolean; path: string; incoming?: boolean; updatedAt: string; lines: Line[];
  customerId?: string | null; customerName?: string; done: () => void;
};

export function StockEdit(props: Props) {
  // Keep the opened revision with its form, even when a background refetch arrives.
  const [base] = useState(props);
  const [lines, setLines] = useState(base.lines);
  const [customerId, setCustomer] = useState(base.customerId ?? null);
  const [reason, setReason] = useState("");
  const { data: products } = useProductOptions();
  const { data: customers } = useCustomerOptions();
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: async () => base.reservation ? unwrap(await apiClient.patch<ApiResponse<unknown>>(base.path,{
      updatedAt:base.updatedAt,reason,customerId,items:lines.map(({productId,quantity})=>({productId,quantity}))
    })) : unwrap(await apiClient.post<ApiResponse<{id: string}>>(base.path, {
      updatedAt: base.updatedAt, customerId, reason,
      items: lines.map(({id, productId, quantity}) => ({id, productId, quantity}))
    })),
    onSuccess: async () => {
      await cache.invalidateQueries();
      base.done();
    }
  });
  const sign = base.incoming ? 1 : -1;
  const differences = new Map<string, number>();
  for (const [i, line] of lines.entries()) {
    const old = base.lines[i];
    differences.set(old.productId, (differences.get(old.productId) ?? 0) - sign * old.quantity);
    differences.set(line.productId, (differences.get(line.productId) ?? 0) + sign * line.quantity);
  }
  const changes = [...differences].filter(([,delta]) => delta !== 0);
  const changedCustomer = customerId !== (base.customerId ?? null);
  const duplicate = new Set(lines.map(l => l.productId)).size !== lines.length;
  const field = "block w-full rounded-md border bg-background px-3 py-2 mt-1";
  const active = products?.filter(p => p.status === "active") ?? [];
  const buyers = customers?.filter(c => c.status === "active") ?? [];
  return <Card>
    <CardHeader><CardTitle>{base.reservation ? "Edit reservation" : "Correct this transaction"}</CardTitle></CardHeader>
    <CardContent>
      <form className="space-y-4 text-sm" onSubmit={event => {
        event.preventDefault();
        if (!save.isPending) save.mutate();
      }}>
        {base.customerId && <label className="block">Customer
          <select className={field} value={customerId ?? ""} onChange={e => setCustomer(e.target.value)}>
            {!buyers.some(c => c.id === base.customerId) && <option value={base.customerId}>{base.customerName ?? base.customerId}</option>}
            {buyers.map(c => <option key={c.id} value={c.id}>{c.name} {c.phone}</option>)}
          </select>
        </label>}
        {lines.map((line, index) => <div key={line.id} className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <label>Product
            {base.count ? <span className={field}>{line.name}</span> : <select className={field} value={line.productId} onChange={e => setLines(lines.map(l => l.id === line.id ? {...l, productId: e.target.value} : l))}>
              {!active.some(p => p.id === base.lines[index].productId) && <option value={base.lines[index].productId}>{line.name}</option>}
              {active.map(p => <option key={p.id} value={p.id} disabled={base.lines.some(l => l.id !== line.id && l.productId === p.id)}>{p.name} ({p.unit})</option>)}
            </select>}
          </label>
          <label>Quantity (was {base.lines[index].quantity})
            <input className={field} type="number" required min={base.path.startsWith("/verifications/") ? 0 : 1} max={2147483647} step={1} value={Number.isNaN(line.quantity) ? "" : line.quantity}
              onChange={e => setLines(lines.map(l => l.id === line.id ? {...l, quantity: e.target.valueAsNumber} : l))} />
          </label>
        </div>)}
        <label className="block">Reason for correction
          <input className={field} required maxLength={500} minLength={3} value={reason} onChange={e => setReason(e.target.value)} />
        </label>
        <div aria-live="polite" className="rounded-md bg-muted p-3">
          {changedCustomer && <p>{base.customerName} to {buyers.find(c => c.id === customerId)?.name}</p>}
          {!changes.length && <p>No inventory change</p>}
          {changes.map(([id, delta]) => <p key={id}>{products?.find(p => p.id === id)?.name ?? base.lines.find(l => l.productId === id)?.name}: {base.reservation ? "available" : "stock"} {delta > 0 ? "+" : ""}{delta}</p>)}
          {duplicate && <p>Choose different products for each line.</p>}
        </div>
        {save.error && <p role="alert" className="text-destructive">{save.error.message}</p>}
        <Button type="submit" disabled={duplicate || save.isPending || reason.trim().length < 3 || (!changes.length && !changedCustomer)}>
          {save.isPending ? "Saving..." : "Confirm correction"}
        </Button>
      </form>
    </CardContent>
  </Card>;
}
