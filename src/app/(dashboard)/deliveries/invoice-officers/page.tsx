"use client";

import Image from "next/image";
import { useState } from "react";
import { Pencil, Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiClient, unwrap } from "@/lib/api-client";
import { useApiQuery } from "@/hooks/use-api";
import type { ApiResponse } from "@/types/api.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions } from "@/components/shared/row-actions";
import { FormActions } from "@/components/shared/form-fields";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { readImage } from "@/features/deliveries/components/pod-editor";

type Officer = { userId: string; fullName: string; phone: string; active: boolean };
const blankOfficer: Officer = { userId: "", fullName: "", phone: "", active: true };
const defaultBox = { x: 0.15, y: 0.78, width: 0.42, height: 0.12 };
const positionLabels = { x: "From left", y: "From top", width: "Width", height: "Height" };

export default function Page() {
  const query = useApiQuery(["pod", "officers"], async () => unwrap(await apiClient.get<ApiResponse<{
    officers: Officer[];
    users: { id: string; name: string | null; username: string | null }[];
  }>>("/pod/officers")));
  const template = useApiQuery(["pod", "template"], async () => unwrap(await apiClient.get<ApiResponse<typeof defaultBox | null>>("/pod/template")));
  const [draft, setDraft] = useState<Officer | null>(null);
  const [editing, setEditing] = useState(false);
  const [box, setBox] = useState(defaultBox);
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const validBox = box.x >= 0 && box.y >= 0 && box.width > 0 && box.height > 0 && box.x + box.width <= 1 && box.y + box.height <= 1;

  function openOfficer(officer?: Officer) {
    setEditing(Boolean(officer));
    setDraft(officer ? { ...officer } : { ...blankOfficer });
    setError("");
  }

  async function saveOfficer() {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      await apiClient.post("/pod/officers", draft);
      await query.refetch();
      setDraft(null);
      toast.success("Invoice officer saved.");
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function savePosition() {
    setBusy(true);
    try {
      await apiClient.put("/pod/template", box);
      await template.refetch();
      toast.success("Signature position saved.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const columns: ColumnDef<Officer>[] = [
    { key: "fullName", header: "Name", className: "font-medium", sortable: true },
    { key: "phone", header: "Phone", cell: row => row.phone || "—" },
    { key: "account", header: "User account", cell: row => query.data?.users.find(user => user.id === row.userId)?.username || query.data?.users.find(user => user.id === row.userId)?.name || "—" },
    { key: "status", header: "Status", cell: row => <StatusBadge status={row.active ? "active" : "inactive"} /> },
    { key: "actions", header: "Actions", align: "center", cell: row => <InlineActions actions={[{ label: "Edit officer", icon: Pencil, onClick: () => openOfficer(row) }]} /> },
  ];

  return (
    <div className="container-page flex min-w-0 flex-col gap-6">
      <PageHeader title="Invoice Officers" description="Manage invoice signature collection and configure the invoice template." />
      <Tabs defaultValue="officers" className="gap-4">
        <TabsList aria-label="Invoice officer management"><TabsTrigger value="officers">Officers</TabsTrigger><TabsTrigger value="template">Signature Template</TabsTrigger></TabsList>
        <TabsContent value="officers">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle>Registered officers</CardTitle>
              <Button onClick={() => openOfficer()} disabled={query.isLoading || !!query.error}><Plus className="size-4" /> Add officer</Button>
            </CardHeader>
            <CardContent>
              {query.error ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> :
                <DataTable columns={columns} data={query.data?.officers ?? []} rowKey={row => row.userId}
                  isLoading={query.isLoading} onRowClick={openOfficer} emptyTitle="No officers registered" />}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="template">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle>Invoice signature position</CardTitle>
              <Button variant="outline" disabled={!template.data || busy} onClick={() => {
                if (template.data) { setBox(template.data); toast.success("Saved position loaded."); }
              }}>Load Saved Position</Button>
            </CardHeader>
            <CardContent>
              {template.error && <ErrorState error={template.error} onRetry={() => void template.refetch()} compact />}
              <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="min-w-0 space-y-3">
                  <Label htmlFor="template-image">Sample invoice (PNG or JPEG)</Label>
                  <Input id="template-image" type="file" accept="image/png,image/jpeg" onChange={async event => {
                    try { if (event.target.files?.[0]) setImage(await readImage(event.target.files[0])); }
                    catch (error) { toast.error((error as Error).message); }
                  }} />
                  <div className="flex min-h-72 items-center justify-center overflow-hidden rounded-lg border bg-muted/50 p-4">
                    {image ? <div className="relative w-fit max-w-full">
                      <Image src={image} alt="Invoice template sample" width={1000} height={1400} unoptimized className="h-auto max-h-[700px] w-auto max-w-full" />
                      <div aria-hidden className="pointer-events-none absolute border-2 border-blue-600 bg-blue-300/25"
                        style={{ left: box.x*100+"%", top: box.y*100+"%", width: box.width*100+"%", height: box.height*100+"%" }} />
                    </div> : <div className="space-y-2 text-center text-sm text-muted-foreground"><Upload className="mx-auto size-6" /><p>Upload an invoice to preview the signature position.</p></div>}
                  </div>
                </div>
                <div className="space-y-4 rounded-lg border p-4">
                  <h3 className="text-sm font-semibold">Position controls</h3>
                  <p className="text-xs text-muted-foreground">Set the signature area as percentages of the invoice.</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(Object.keys(positionLabels) as (keyof typeof positionLabels)[]).map(key => <div key={key} className="space-y-2">
                      <Label htmlFor={"position-"+key}>{positionLabels[key]} (%)</Label>
                      <Input id={"position-"+key} type="number" min={0} max={100} step={0.1} value={Math.round(box[key]*1000)/10}
                        onChange={event => setBox({ ...box, [key]: Number(event.target.value)/100 })} />
                    </div>)}
                  </div>
                  {!validBox && <p role="alert" className="text-sm text-destructive">The signature area must fit inside the invoice.</p>}
                  <Button className="w-full" disabled={busy || !image || !validBox} onClick={() => void savePosition()}>{busy ? "Saving..." : "Save signature position"}</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <Dialog open={!!draft} onOpenChange={open => { if (!open && !busy) setDraft(null); }}>
        <DialogContent className="form-dialog sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit invoice officer" : "New invoice officer"}</DialogTitle>
            <DialogDescription>Link the officer to an existing user account.</DialogDescription>
          </DialogHeader>
          {draft && <form onSubmit={event => { event.preventDefault(); void saveOfficer(); }}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="officer-account">User account *</Label>
                <Select value={draft.userId} onValueChange={userId => setDraft({ ...draft, userId })}>
                  <SelectTrigger id="officer-account" className="w-full"><SelectValue placeholder="Choose an active user" /></SelectTrigger>
                  <SelectContent>{draft.userId && !query.data?.users.some(user => user.id === draft.userId) && <SelectItem value={draft.userId}>Current account</SelectItem>}{query.data?.users.map(user => <SelectItem key={user.id} value={user.id}>{user.name || user.username || "User"}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label htmlFor="officer-name">Full name *</Label><Input id="officer-name" required maxLength={120} value={draft.fullName} onChange={event => setDraft({ ...draft, fullName: event.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="officer-phone">Phone number</Label><Input id="officer-phone" type="tel" maxLength={40} value={draft.phone} onChange={event => setDraft({ ...draft, phone: event.target.value })} /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={event => setDraft({ ...draft, active: event.target.checked })} /> Active officer</label>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
            <FormActions onCancel={() => setDraft(null)} isSubmitting={busy} submitDisabled={!draft.userId || !draft.fullName.trim()} submitLabel="Save officer" />
          </form>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
