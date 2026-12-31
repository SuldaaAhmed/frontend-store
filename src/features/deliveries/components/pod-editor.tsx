"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import { useApiQuery } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePermissions } from "@/hooks/use-permissions";
import { PERMISSIONS } from "@/lib/permissions";
import { signatureImage } from "./signature-image";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList } from "@/components/shared/detail-list";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { toast } from "sonner";

export type Invoice = {
 customerKey?: string;
 stockOutDates?: string[];
 submittedByName?: string | null;
 readyAt?: string | null;
 legacy?: boolean;
 totalQuantity?: number;
 deliveredQuantity?: number;
 deliveries?: { id: string; referenceNumber: string; driver: string; quantity: number; status: string; pickedUpAt: string }[];
 id: string; referenceNumber: string; updatedAt: string; status: string;
 invoiceOfficer?: { fullName: string } | null;
 deliveryStaff?: { fullName: string } | null;
 pod?: { receivedBy: string; submittedAt: string } | null;
 stockOut: { invoiceNumber: string | null; customer?: { fullName: string } | null; cashCustomerName: string | null;
 items: { quantity: number; bonusQuantity?: number; bonusReason?: string | null; product: { name: string } }[] };
};

export async function readImage(file: File) {
 if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 8_000_000) throw new Error("Choose a PNG or JPEG up to 8 MB.");
 return new Promise<string>((resolve, reject) => {
   const reader = new FileReader();
   reader.onload = () => resolve(String(reader.result));
   reader.onerror = () => reject(new Error("Unable to read image."));
   reader.readAsDataURL(file);
 });
}

export function PodEditor({ id }: { id: string }) {
 const cache = useQueryClient();
 const endpoint = "/deliveries/" + id + "/pod";
 const query = useApiQuery(["pod", id], async () => unwrap(await apiClient.get<ApiResponse<Invoice>>(endpoint)));
 const [completionReason, setCompletionReason] = useState("");
 const [confirmedComplete, setConfirmedComplete] = useState(false);
 const [officerId, setOfficerId] = useState("");
 const [assignmentReason, setAssignmentReason] = useState("");
 const { hasPermission } = usePermissions();
 const officers = useApiQuery(["pod", "officers"], async () => unwrap(await apiClient.get<ApiResponse<{ officers: { id: string; fullName: string }[] }>>("/pod/officers")), { enabled: hasPermission(PERMISSIONS.POD_MANAGE) });
 const [document, setDocument] = useState("");
 const [receivedBy, setReceivedBy] = useState("");
 const [signature, setSignature] = useState("");
 const [preview, setPreview] = useState("");
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");
 const canvas = useRef<HTMLCanvasElement>(null);
 const drawing = useRef(false);
 const stroked = useRef(false);
 useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
 function invalidatePreview() { setPreview(""); }
 async function send(confirm: boolean) {
   if (!document || !signature || !receivedBy.trim() || !query.data) { setError("Add an invoice image, recipient and signature."); return; }
   setBusy(true); setError("");
   try {
     const response = await fetch(apiClient.buildUrl(endpoint), {
       method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ document, signature, receivedBy, updatedAt: query.data.updatedAt, preview: !confirm }),
     });
     if (!response.ok) { const data = await response.json(); throw new Error(data.message); }
     if (confirm) { setPreview(""); await cache.invalidateQueries({ queryKey: ["pod"] }); toast.success("Proof of delivery saved."); }
     else setPreview(URL.createObjectURL(await response.blob()));
   } catch (error) { setError(error instanceof Error ? error.message : "Unable to save."); }
   finally { setBusy(false); }
 }
  if (query.isLoading) return <PageLoader label="Loading invoice..." />;
  if (query.error || !query.data) return <ErrorState error={query.error} title="Invoice not found" onRetry={() => void query.refetch()} />;
  const invoice = query.data;
  const drivers = [...new Set(invoice.deliveries?.map(delivery => delivery.driver) ?? [invoice.deliveryStaff?.fullName])].filter(Boolean).join(", ");
  const customer = invoice.stockOut.customer?.fullName || invoice.stockOut.cashCustomerName || "Cash customer";
  const status = invoice.pod ? "submitted" : invoice.readyAt ? "ready_for_signature" : "waiting_for_delivery";
  const canManage = hasPermission(PERMISSIONS.POD_MANAGE);
  const allDelivered = !invoice.deliveries?.some(delivery => delivery.status !== "DELIVERED");

  async function assign() {
    setBusy(true);
    setError("");
    try {
      await apiClient.post("/deliveries/" + id + "/invoice-officer", { officerId, reason: assignmentReason, updatedAt: invoice.updatedAt });
      await cache.invalidateQueries({ queryKey: ["pod"] });
      setAssignmentReason("");
      toast.success("Invoice officer assignment saved.");
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }

  async function updateReady() {
    setBusy(true);
    setError("");
    try {
      await apiClient.post("/deliveries/" + id + "/invoice-ready", { ready: !invoice.readyAt, updatedAt: invoice.updatedAt, reason: completionReason });
      setPreview("");
      setSignature("");
      setCompletionReason("");
      setConfirmedComplete(false);
      await cache.invalidateQueries({ queryKey: ["pod"] });
      toast.success(invoice.readyAt ? "Invoice reopened." : "Invoice is ready for signature.");
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }

  async function viewFile(file: string) {
    setError("");
    try {
      const blob = await apiClient.download(endpoint, { params: { file } });
      setPreview(URL.createObjectURL(blob));
    } catch (error) { setError((error as Error).message); }
  }

  async function downloadSigned() {
    setError("");
    try {
      const blob = await apiClient.download(endpoint, { params: { file: "signed.pdf" } });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = "signed-invoice.pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setError((error as Error).message); }
  }

  return (
    <div className="container-page flex min-w-0 max-w-6xl flex-col gap-6">
      <PageHeader title={invoice.stockOut.invoiceNumber || invoice.referenceNumber} description={customer}
        backHref="/deliveries/invoices" backLabel="Back to invoices"
        badge={<StatusBadge status={status} label={invoice.pod ? "Submitted" : invoice.readyAt ? "Ready for Signature" : "Waiting for Delivery"} />} />

      <Card>
        <CardContent>
          <DetailList columns={3} items={[
            { label: "Customer", value: customer },
            { label: "Delivery staff", value: drivers || "Unassigned" },
            { label: "Invoice officer", value: invoice.invoiceOfficer?.fullName || "Not assigned" },
            { label: "Delivery status", value: <StatusBadge status={invoice.status.toLowerCase()} /> },
            { label: "Total quantity", value: invoice.totalQuantity ?? invoice.stockOut.items.reduce((sum, item) => sum + item.quantity, 0) },
            { label: "Delivered quantity", value: invoice.deliveredQuantity ?? "?" },
          ]} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Products issued</CardTitle></CardHeader>
          <CardContent>
            <Table className="w-full! min-w-0! table-fixed">
              <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="w-28 text-right">Qty</TableHead></TableRow></TableHeader>
              <TableBody>{invoice.stockOut.items.map((item, index) => <TableRow key={index}>
                <TableCell>{item.product.name}</TableCell>
                <TableCell className="text-right tabular-nums">{item.quantity}{!!item.bonusQuantity && <span className="block text-xs text-muted-foreground">{item.quantity - item.bonusQuantity} sale + {item.bonusQuantity} bonus</span>}</TableCell>
              </TableRow>)}</TableBody>
            </Table>
          </CardContent>
        </Card>
        {invoice.deliveries && <Card>
          <CardHeader><CardTitle>Delivery progress</CardTitle></CardHeader>
          <CardContent>
            <Table className="w-full! min-w-0! table-fixed">
              <TableHeader><TableRow><TableHead>Delivery</TableHead><TableHead>Driver</TableHead><TableHead className="w-14 text-right">Qty</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>{invoice.deliveries.map(delivery => <TableRow key={delivery.id}>
                <TableCell>{delivery.referenceNumber}</TableCell><TableCell>{delivery.driver}</TableCell>
                <TableCell className="text-right tabular-nums">{delivery.quantity}</TableCell><TableCell><StatusBadge status={delivery.status.toLowerCase()} /></TableCell>
              </TableRow>)}</TableBody>
            </Table>
          </CardContent>
        </Card>}
      </div>

      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}
      {!invoice.pod && canManage && <div className="grid items-start gap-5 lg:grid-cols-2">
        {!invoice.readyAt && <Card>
          <CardHeader><CardTitle>Assign / change Invoice Officer</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="assign-officer">Invoice officer</Label>
              <Select value={officerId} onValueChange={setOfficerId}>
                <SelectTrigger id="assign-officer" className="w-full"><SelectValue placeholder="Choose officer" /></SelectTrigger>
                <SelectContent>{officers.data?.officers.map(person => <SelectItem key={person.id} value={person.id}>{person.fullName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label htmlFor="assignment-reason">Reason for assignment</Label><Input id="assignment-reason" value={assignmentReason} onChange={event => setAssignmentReason(event.target.value)} /></div>
            {officers.error && <p role="alert" className="text-sm text-destructive">{officers.error.message}</p>}
            <div className="flex justify-end"><Button disabled={!officerId || assignmentReason.trim().length < 3 || busy} onClick={() => void assign()}>Save assignment</Button></div>
          </CardContent>
        </Card>}
        {!invoice.legacy && <Card>
          <CardHeader><CardTitle>{invoice.readyAt ? "Ready for Signature" : "Confirm delivery completion"}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {!invoice.readyAt && <>
              {(!allDelivered || !invoice.invoiceOfficer) && <p className="rounded-lg border bg-muted p-3 text-sm text-muted-foreground">
                {!allDelivered ? "All deliveries must be completed." : "Assign an invoice officer first."}
              </p>}
              <label className="flex items-start gap-2 text-sm"><input className="mt-1 shrink-0" type="checkbox" checked={confirmedComplete} onChange={event => setConfirmedComplete(event.target.checked)} />I confirm the customer&apos;s entire order has been delivered.</label>
            </>}
            <div className="space-y-2"><Label htmlFor="completion-reason">{invoice.readyAt ? "Reason for reopening" : "Completion note"}</Label>
              <Input id="completion-reason" value={completionReason} onChange={event => setCompletionReason(event.target.value)} /></div>
            <div className="flex justify-end"><Button variant={invoice.readyAt ? "outline" : "default"}
              disabled={busy || completionReason.trim().length < 3 || !invoice.readyAt && (!confirmedComplete || !invoice.invoiceOfficer || !allDelivered)}
              onClick={() => void updateReady()}>{invoice.readyAt ? "Reopen invoice" : "Ready for Signature"}</Button></div>
          </CardContent>
        </Card>}
      </div>}

      {invoice.pod ? <Card>
        <CardHeader><CardTitle>Proof of delivery</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <DetailList columns={3} items={[
            { label: "Received by", value: invoice.pod.receivedBy },
            { label: "Submitted by", value: invoice.submittedByName || invoice.invoiceOfficer?.fullName },
            { label: "Submitted at", value: new Date(invoice.pod.submittedAt).toLocaleString() },
          ]} />
          <div className="flex flex-wrap gap-2">
            {["original", "signature", "signed.pdf"].map(file => <Button key={file} variant="outline" onClick={() => void viewFile(file)}>View {file === "signed.pdf" ? "signed invoice" : file}</Button>)}
            <Button onClick={() => void downloadSigned()}>Download signed invoice</Button>
          </div>
          {preview && <iframe title="Saved POD document" src={preview} className="h-[600px] w-full rounded-lg border" />}
        </CardContent>
      </Card> : invoice.readyAt && hasPermission(PERMISSIONS.POD_CREATE) ? <Card>
        <CardHeader><CardTitle>Collect proof of delivery</CardTitle></CardHeader>
        <CardContent>
          <fieldset disabled={busy} className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="invoice-image">Invoice image (PNG or JPEG)</Label>
                <Input id="invoice-image" type="file" accept="image/png,image/jpeg" onChange={async event => {
                  try { if (event.target.files?.[0]) { setDocument(await readImage(event.target.files[0])); invalidatePreview(); } }
                  catch (error) { setError((error as Error).message); }
                }} />
                <div className="flex min-h-48 items-center justify-center rounded-lg border bg-muted/40 p-3">
                  {document ? <Image src={document} alt="Original invoice" width={1000} height={1400} unoptimized className="h-auto max-h-80 w-auto max-w-full object-contain" /> : <p className="text-center text-sm text-muted-foreground">Upload the customer&apos;s invoice.</p>}
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="received-by">Received / signed by</Label>
                <Input id="received-by" maxLength={120} value={receivedBy} onChange={event => { setReceivedBy(event.target.value); invalidatePreview(); }} />
                <div className="flex items-center justify-between gap-2"><Label>Customer signature</Label><Button variant="outline" size="sm" onClick={() => { canvas.current?.getContext("2d")?.clearRect(0, 0, 800, 240); setSignature(""); invalidatePreview(); }}>Clear</Button></div>
                <canvas ref={canvas} width={800} height={240} aria-label="Customer signature pad"
                  className="w-full touch-none rounded-lg border border-dashed bg-white"
                  onPointerDown={event => {
                    drawing.current = true; stroked.current = false; event.currentTarget.setPointerCapture(event.pointerId);
                    const box = event.currentTarget.getBoundingClientRect();
                    const context = event.currentTarget.getContext("2d")!;
                    context.strokeStyle = "#111"; context.lineWidth = 3; context.lineCap = "round";
                    context.beginPath(); context.moveTo((event.clientX - box.left) * 800 / box.width, (event.clientY - box.top) * 240 / box.height);
                    invalidatePreview();
                  }}
                  onPointerMove={event => {
                    if (!drawing.current) return;
                    const box = event.currentTarget.getBoundingClientRect(), context = event.currentTarget.getContext("2d")!;
                    stroked.current = true;
                    context.lineTo((event.clientX - box.left) * 800 / box.width, (event.clientY - box.top) * 240 / box.height); context.stroke();
                  }}
                  onPointerUp={event => { drawing.current = false; if (stroked.current) setSignature(signatureImage(event.currentTarget)); }}
                  onPointerCancel={() => { drawing.current = false; }} />
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              <Button onClick={() => void send(false)} disabled={!signature || !document || !receivedBy.trim() || busy}>{busy ? "Processing..." : "Review signed invoice"}</Button>
            </div>
            {preview && <div className="space-y-3"><h3 className="font-semibold">Review signed invoice</h3><iframe title="Signed invoice preview" src={preview} className="h-[600px] w-full rounded-lg border" />
              <div className="flex justify-end"><Button onClick={() => void send(true)}>Confirm POD</Button></div></div>}
          </fieldset>
        </CardContent>
      </Card> : !canManage && <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">{invoice.readyAt ? "Ready for Signature" : "Waiting for delivery completion and management confirmation."}</p>}
    </div>
  );
}
