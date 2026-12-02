"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, Save } from "lucide-react";
import { toast } from "sonner";

import { PRODUCT_UNITS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Pagination } from "@/components/ui/pagination";
import { DateField, FormActions, FormRow, FormSection, NumberField, SelectField, SwitchField, TextField } from "@/components/shared/form-fields";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";

/* ---------- demo schema (validation) ---------- */

const demoSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  quantity: z
    .number({ error: "Enter a quantity" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  unit: z.string().min(1, "Select a unit"),
  receivedOn: z.date({ error: "Pick a date" }),
  urgent: z.boolean(),
  note: z.string().trim().max(200, "Note must be at most 200 characters").optional(),
});

type DemoFormValues = z.infer<typeof demoSchema>;

const unitOptions = PRODUCT_UNITS.map((unit) => ({ value: unit, label: unit }));

/* ---------- demo table data ---------- */

interface DemoRow {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  status: "active" | "inactive";
}

const DEMO_ROWS: DemoRow[] = [
  { id: "1", name: "Basmati Rice 5kg", unit: "bag", quantity: 42, status: "active" },
  { id: "2", name: "Cooking Oil 1L", unit: "bottle", quantity: 8, status: "active" },
  { id: "3", name: "Sugar 1kg", unit: "pack", quantity: 0, status: "inactive" },
  { id: "4", name: "Powder Milk 400g", unit: "tin", quantity: 17, status: "active" },
  { id: "5", name: "Spaghetti 500g", unit: "pack", quantity: 3, status: "active" },
  { id: "6", name: "Tomato Paste 400g", unit: "tin", quantity: 25, status: "inactive" },
];

const DEMO_COLUMNS: ColumnDef<DemoRow>[] = [
  { key: "name", header: "Product", sortable: true },
  { key: "unit", header: "Unit", hideBelow: "md" },
  { key: "quantity", header: "Qty", align: "right", sortable: true },
  { key: "status", header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
];

/* ---------- component ---------- */

export function UiDemo() {
  const [tableLoading, setTableLoading] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const pageSize = 3;
  const totalPages = Math.ceil(DEMO_ROWS.length / pageSize);
  const pageRows = DEMO_ROWS.slice((page - 1) * pageSize, page * pageSize);

  const form = useForm<DemoFormValues>({
    resolver: zodResolver(demoSchema),
    defaultValues: { name: "", quantity: 1, unit: "pcs", receivedOn: new Date(), urgent: false, note: "" },
    mode: "onTouched",
  });

  const onSubmit = (values: DemoFormValues) => {
    toast.success("Form submitted", { description: `${values.name} · ${values.quantity} ${values.unit}${values.urgent ? " · urgent" : ""}` });
  };

  const triggerTableLoading = () => {
    setTableLoading(true);
    window.setTimeout(() => setTableLoading(false), 1200);
  };

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Form + toast */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Form
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="text-muted-foreground size-4" />
                </TooltipTrigger>
                <TooltipContent>react-hook-form + zod validation; submit fires a toast.</TooltipContent>
              </Tooltip>
            </CardTitle>
            <CardDescription>Validation, pending state and success toast</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FormSection title="Demo record">
                <FormRow cols={2}>
                  <TextField control={form.control} name="name" label="Name" placeholder="e.g. Basmati Rice 5kg" required autoFocus />
                  <NumberField control={form.control} name="quantity" label="Quantity" min={1} required />
                  <SelectField control={form.control} name="unit" label="Unit" options={unitOptions} required />
                  <DateField control={form.control} name="receivedOn" label="Received on" required />
                  <SwitchField control={form.control} name="urgent" label="Urgent" description="Marks the record as urgent" className="sm:col-span-2" />
                </FormRow>
              </FormSection>
              <FormActions className="mt-6" submitLabel="Submit" isSubmitting={form.formState.isSubmitting} onCancel={() => form.reset()} />
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => toast.success("Saved successfully")}>Success toast</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => toast.error("Something went wrong")}>Error toast</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => toast.info("Heads up — this is informational")}>Info toast</Button>
            </div>
          </CardContent>
        </Card>

        {/* Dialog */}
        <Card>
          <CardHeader>
            <CardTitle>Dialog</CardTitle>
            <CardDescription>Modal with form fields, cancel and confirm actions</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Open dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Demo dialog</DialogTitle>
                  <DialogDescription>Change the values and confirm — the result is shown as a toast.</DialogDescription>
                </DialogHeader>
                <DialogDemoForm />
              </DialogContent>
            </Dialog>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground text-sm">Skeleton loading:</span>
              <div className="flex flex-1 items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table + tabs + pagination */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>Table</span>
              <Button type="button" size="sm" variant="outline" onClick={triggerTableLoading}>
                Simulate loading
              </Button>
            </CardTitle>
            <CardDescription>Sortable columns, status badges, responsive hiding, loading and empty states, pagination</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="rows">
              <TabsList>
                <TabsTrigger value="rows">With data</TabsTrigger>
                <TabsTrigger value="empty">Empty state</TabsTrigger>
              </TabsList>
              <TabsContent value="rows" className="mt-4">
                <DataTable
                  columns={DEMO_COLUMNS}
                  data={pageRows}
                  rowKey={(row) => row.id}
                  isLoading={tableLoading}
                  loadingRows={pageSize}
                />
                <Pagination
                  className="mt-4"
                  page={page}
                  totalPages={totalPages}
                  total={DEMO_ROWS.length}
                  limit={pageSize}
                  pageSizeOptions={[3, 6]}
                  onPageChange={setPage}
                  onLimitChange={() => setPage(1)}
                  itemName="rows"
                />
              </TabsContent>
              <TabsContent value="empty" className="mt-4">
                <DataTable columns={DEMO_COLUMNS} data={[]} rowKey={(row) => row.id} emptyTitle="No rows" emptyDescription="This is the empty state." />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}

function DialogDemoForm() {
  const form = useForm<{ label: string }>({
    resolver: zodResolver(z.object({ label: z.string().trim().min(2, "Enter at least 2 characters") })),
    defaultValues: { label: "" },
  });

  return (
    <form
      onSubmit={form.handleSubmit(({ label }) => toast.success("Dialog confirmed", { description: label }))}
      noValidate
      className="space-y-4"
    >
      <TextField control={form.control} name="label" label="Label" placeholder="Type something…" required autoFocus />
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit">
          <Save className="size-4" />
          Confirm
        </Button>
      </DialogFooter>
    </form>
  );
}

