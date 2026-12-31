"use client";

import { useState } from "react";
import { useSalesOptions } from "@/features/sales/api";
import { useApiMutation } from "@/hooks/use-api";
import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type { StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function SalesDetailsEdit({ record, done }: { record: StockOutRecord; done: () => void }) {
  const [base] = useState(record);
  const [salesId, setSalesId] = useState(base.sales?.id ?? "");
  const [invoice, setInvoice] = useState(base.invoiceNumber ?? "");
  const [reason, setReason] = useState("");
  const options = useSalesOptions(true, true);
  const save = useApiMutation<void, { id: string }>({
    mutationFn: async () => unwrap(await apiClient.post<ApiResponse<{ id: string }>>(
      API_ENDPOINTS.STOCK_OUT.DETAIL(base.id) + "/sales-details",
      { updatedAt: base.updatedAt, salesId: salesId || null, invoiceNumber: invoice.trim(), reason: reason.trim() },
    )),
    invalidate: [["stock-out"], ["sales-report"], ["reports"], ["activity-logs"]],
    successMessage: "Sales and invoice correction saved",
    onSuccess: done,
  });
  const changed = salesId !== (base.sales?.id ?? "") || invoice.trim() !== (base.invoiceNumber ?? "");
  return (
    <Card>
      <CardHeader><CardTitle>Sales and invoice</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={event => {
          event.preventDefault();
          if (changed && reason.trim().length >= 3 && !save.isPending) save.mutate();
        }}>
          <div className="space-y-2">
            <Label htmlFor="correct-sales">Sales Person</Label>
            <select id="correct-sales" className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
              value={salesId} onChange={event => setSalesId(event.target.value)} disabled={save.isPending}>
              <option value="" disabled={Boolean(base.sales)}>Select Sales</option>
              {base.sales && !options.data?.some(person => person.id === base.sales?.id) &&
                <option value={base.sales.id}>{base.sales.name} (current)</option>}
              {options.data?.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
            {options.isLoading && <p className="text-xs text-muted-foreground">Loading Sales…</p>}
            {options.isError && <Button type="button" variant="outline" onClick={() => options.refetch()}>Retry loading Sales</Button>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="correct-invoice">Invoice Number (optional)</Label>
            <Input id="correct-invoice" value={invoice} maxLength={60} onChange={event => setInvoice(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sales-correction-reason">Reason for change</Label>
            <Textarea id="sales-correction-reason" value={reason} required minLength={3} maxLength={500}
              onChange={event => setReason(event.target.value)} />
          </div>
          {save.error && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>}
          <Button type="submit" disabled={!changed || reason.trim().length < 3 || save.isPending}>
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
