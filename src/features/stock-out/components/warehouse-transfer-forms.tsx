
"use client";

import { useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import { Combobox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormRow, FormSection } from "@/components/shared/form-fields";
import { ErrorState } from "@/components/shared/error-state";
import { INVENTORY_RELATED_KEYS } from "@/features/stock-in/hooks/use-stock-in";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const selectClass =
  "border-input bg-background h-9 w-full rounded-md border px-2 text-sm";


const mainWarehouse = "Main Warehouse";

type Product = {
  id: string;
  name: string;
  unit: string;
  availableQuantity: number;
};

type Saved = {
  id: string;
  referenceNumber: string;
};

type Props = {
  onSuccess?: (record: Saved) => void;
  onCancel?: () => void;
  defaultProductId?: string;
};

type Item = {
  productId: string;
  quantity: number;
  expectedQuantity?: number;
  receivedQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  note: string;
};

const newItem = (productId = ""): Item => ({
  productId,
  quantity: 1,
  receivedQuantity: 0,
  damagedQuantity: 0,
  missingQuantity: 0,
  note: "",
});

function Field({
  name,
  label,
  required,
  type = "text",
  defaultValue,
  readOnly,
}: {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>
        {label}
        {required && " *"}
      </Label>
      <Input
        id={name}
        name={readOnly ? undefined : name}
        required={required}
        type={type}
        defaultValue={defaultValue}
        readOnly={readOnly}
        placeholder={readOnly || type === "date" ? undefined : label}
        maxLength={type === "tel" ? 40 : 200}
      />
    </div>
  );
}

function transferClock() {
  const now = new Date();

  const date = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 10);

  return {
    date,
    hour: now.getHours() % 12 || 12,
    minute: String(now.getMinutes()).padStart(2, "0"),
    period: now.getHours() < 12 ? "AM" : "PM",
  };
}

function TransferTime({
  clock,
}: {
  clock: ReturnType<typeof transferClock>;
}) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium">
        Transfer time *
      </legend>

      <div className="grid grid-cols-3 gap-2">
        <select
          aria-label="Transfer hour"
          name="hour"
          className={selectClass}
          defaultValue={clock.hour}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1}>{i + 1}</option>
          ))}
        </select>

        <select
          aria-label="Transfer minute"
          name="minute"
          className={selectClass}
          defaultValue={clock.minute}
        >
          {Array.from({ length: 60 }, (_, i) => (
            <option key={i}>
              {String(i).padStart(2, "0")}
            </option>
          ))}
        </select>

        <select
          aria-label="AM or PM"
          name="period"
          className={selectClass}
          defaultValue={clock.period}
        >
          <option>AM</option>
          <option>PM</option>
        </select>
      </div>
    </fieldset>
  );
}

function useTransferSubmit(path: string) {
  const cache = useQueryClient();

  const request = useRef<{
    id: string;
    payload: string;
  } | null>(null);

  const pending = useRef(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(payload: object) {
    if (pending.current) return;

    pending.current = true;
    setSaving(true);
    setError(undefined);

    try {
      const serialized = JSON.stringify(payload);

      if (request.current?.payload !== serialized) {
        request.current = {
          id: crypto.randomUUID(),
          payload: serialized,
        };
      }

      const result = unwrap(
        await apiClient.post<ApiResponse<Saved>>(path, {
          ...payload,
          requestId: request.current.id,
        }),
      );

      await Promise.all(
        [
          ["transfers"],
          ["stock-in"],
          ["stock-out"],
          ["reports"],
          ["damaged-products"],
          ["activity-logs"],
          ...INVENTORY_RELATED_KEYS,
        ].map((queryKey) =>
          cache.invalidateQueries({ queryKey }),
        ),
      );

      request.current = null;

      return result;
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to save transfer.",
      );
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return {
    submit,
    saving,
    error,
    setError,
  };
}

export function TransferDispatchForm(props: Props) {
  return <ManualTransferForm {...props} outgoing />;
}

export function IncomingTransferForm(props: Props) {
  return <ManualTransferForm {...props} outgoing={false} />;
}

function ManualTransferForm({
  outgoing,
  onSuccess,
  onCancel,
  defaultProductId,
}: Props & { outgoing: boolean }) {
  const path = outgoing
    ? "/stock-out/transfer-out"
    : "/stock-in/transfer-in";

  const [clock] = useState(transferClock);

  const [rows, setRows] = useState(() => [
    { key: 0, ...newItem(defaultProductId) },
  ]);

  const nextKey = useRef(1);

  const [confirmation, setConfirmation] =
    useState<object | null>(null);

  const [saved, setSaved] = useState<Saved>();

  const form = useRef<HTMLFormElement>(null);

  const save = useTransferSubmit(path);

  const query = useQuery({
    queryKey: ["transfers", "products", path],

    queryFn: async ({ signal }) =>
      unwrap(
        await apiClient.get<
          ApiResponse<{ products: Product[] }>
        >(path, { signal }),
      ),
  });

  const products = query.data?.products ?? [];

  const accounted = (row: Item) =>
    row.receivedQuantity +
    row.damagedQuantity +
    row.missingQuantity;

  const quantityFields = outgoing
    ? [["quantity", "Dispatch quantity"]] as const
    : [
        ["expectedQuantity", "Expected / sent"],
        ["receivedQuantity", "Good received"],
        ["damagedQuantity", "Damaged"],
        ["missingQuantity", "Missing"],
      ] as const;

  async function persist(payload: object) {
    const result = await save.submit(payload);

    if (!result) return;

    setSaved(result);

    form.current?.reset();

    setRows([
      {
        key: nextKey.current++,
        ...newItem(),
      },
    ]);

    toast.success(
      outgoing
        ? `Dispatched ${result.referenceNumber}`
        : `Saved ${result.referenceNumber}`,
    );

    onSuccess?.(result);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = Object.fromEntries(
      new FormData(event.currentTarget),
    ) as Record<string, string>;

    const {
      date,
      hour,
      minute,
      period,
      ...details
    } = values;

    const h24 =
      (Number(hour) % 12) +
      (period === "PM" ? 12 : 0);

    const dateTime = new Date(
      `${date}T${String(h24).padStart(2, "0")}:${minute}:00`,
    );

    for (const row of rows) {
      const product = products.find(
        (item) => item.id === row.productId,
      );

      if (!product) {
        return save.setError(
          "Select an active product on every row.",
        );
      }

      if (
        outgoing &&
        (row.quantity < 1 ||
          row.quantity > product.availableQuantity)
      ) {
        return save.setError(
          `Enter a dispatch quantity within the available stock for ${product.name}.`,
        );
      }

      if (
        !outgoing &&
        (accounted(row) < 1 ||
          accounted(row) > 2147483647 ||
          (row.expectedQuantity !== undefined &&
            row.expectedQuantity !== accounted(row)))
      ) {
        return save.setError(
          `Check the accounted quantity for ${product.name}. Good, damaged and missing must equal expected when supplied.`,
        );
      }
    }

    const items = rows.map(
      ({
        productId,
        note,
        quantity,
        expectedQuantity,
        receivedQuantity,
        damagedQuantity,
        missingQuantity,
      }) =>
        outgoing
          ? {
              productId,
              note,
              quantity,
            }
          : {
              productId,
              note,
              expectedQuantity,
              receivedQuantity,
              damagedQuantity,
              missingQuantity,
            },
    );

    if (!outgoing) {
      for (const key of ["senderPhone", "senderPosition", "vehicleType", "dispatchReference", "invoiceNumber"]) {
        if (!details[key]?.trim()) delete details[key];
      }
    }

    const payload = {
      ...details,

      date: dateTime.toISOString(),

      items,
    };

    if (outgoing) {
      setConfirmation(payload);
    } else {
      void persist(payload);
    }
  }

  return (
    <>
      <form
        className="space-y-6"
        ref={form}
        onSubmit={submit}
      >
        <fieldset
          disabled={save.saving}
          className="min-w-0 space-y-5"
        >
          <FormSection title="Transfer information" className={outgoing ? "[&>div:first-child]:sr-only" : undefined}>
            <FormRow cols={2}>
              {outgoing ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="transfer-reference">Transfer reference</Label>
                    <Input id="transfer-reference" readOnly value={saved?.referenceNumber ?? "Generated on save"} />
                  </div>
                  <Field name="warehouse" label="From warehouse" defaultValue={mainWarehouse} readOnly />
                </>
              ) : (
                <>
                  <Field name="sourceStoreName" label="From store" required />
                  <Field name="warehouse" label="To warehouse" defaultValue={mainWarehouse} readOnly />
                </>
              )}
              <Field name="date" label="Transfer date" type="date" defaultValue={clock.date} required />
              <TransferTime clock={clock} />
              {outgoing ? (
                <>
                  <Field name="destinationStoreName" label="To store" required />
                  <Field name="reason" label="Transfer reason" />
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="invoiceNumber">Invoice number</Label>
                    <Input id="invoiceNumber" name="invoiceNumber" placeholder="Enter invoice number" maxLength={60} />
                  </div>
                  <Field name="dispatchReference" label="Dispatch reference" />
                </>
              )}
            </FormRow>

            {outgoing ? (
              <div className="space-y-1.5">
                <Label htmlFor="transfer-note">Notes</Label>
                <Textarea id="transfer-note" name="note" maxLength={2000} />
              </div>
            ) : <p className="text-muted-foreground text-xs">A transfer reference will be generated on save.</p>}
          </FormSection>

          {!outgoing && (
            <>
              <FormSection title="Sender information" className="border-t pt-5">
                <FormRow cols={2}>
                  <Field name="senderName" label="Sender name" required />
                  <Field name="senderPhone" label="Sender phone" type="tel" />
                </FormRow>
                <Field name="senderPosition" label="Sender position" />
              </FormSection>
              <FormSection title="Driver & vehicle" className="border-t pt-5">
                <FormRow cols={2}>
                  <Field name="driverName" label="Driver name" required />
                  <Field name="driverPhone" label="Driver phone" type="tel" required />
                  <Field name="vehicleRegistration" label="Truck number (plate)" required />
                  <div className="space-y-1.5">
                    <Label htmlFor="vehicleType">Vehicle type</Label>
                    <select name="vehicleType" id="vehicleType" className={selectClass}>
                      <option value="">Select vehicle type</option>
                      {["Truck", "Trailer", "Pickup", "Van", "Container Truck", "Other"].map(type => <option key={type}>{type}</option>)}
                    </select>
                  </div>
                </FormRow>
              </FormSection>
            </>
          )}

          {outgoing && (
            <>
              <FormSection title="Recipient information" className="border-t pt-4">
                <FormRow cols={2}>
                  <Field
                    name="recipientName"
                    label="Recipient name"
                    required
                  />

                  <Field
                    name="recipientPhone"
                    label="Recipient phone"
                    type="tel"
                    required
                  />

                  <Field
                    name="recipientPosition"
                    label="Recipient position"
                  />
                </FormRow>
              </FormSection>

              <FormSection title="Driver and vehicle information" className="border-t pt-4">
                <FormRow cols={2}>
                  <Field
                    name="driverName"
                    label="Driver name"
                    required
                  />

                  <Field
                    name="driverPhone"
                    label="Driver phone"
                    type="tel"
                    required
                  />

                  <Field
                    name="vehicleRegistration"
                    label="Vehicle registration"
                    required
                  />

                  <Field
                    name="vehicleType"
                    label="Vehicle type"
                  />
                </FormRow>
              </FormSection>
            </>
          )}

          <FormSection title="Products">
            {query.error && (
              <ErrorState
                error={query.error}
                onRetry={() => void query.refetch()}
              />
            )}

            {query.isPending && (
              <p
                role="status"
                className="text-muted-foreground text-sm"
              >
                Loading products…
              </p>
            )}

            {query.isSuccess && !products.length && (
              <p className="text-muted-foreground text-sm">
                No active products available.
              </p>
            )}

            {rows.map((row, index) => {
              const product = products.find(p => p.id === row.productId);
              const choices = products.filter(p => p.id === row.productId || !rows.some(r => r.productId === p.id));
              const update = (patch: Partial<Item>) => setRows(items =>
                items.map(item => item.key === row.key ? { ...item, ...patch } : item));
              const total = accounted(row);
              const matches = row.expectedQuantity === undefined || total === row.expectedQuantity;
              const remove = (
                <Button type="button" variant="ghost" size="sm" disabled={rows.length < 2}
                  onClick={() => setRows(items => items.filter(item => item.key !== row.key))}>
                  Remove
                </Button>
              );
              const quantities = quantityFields.map(([field, label]) => (
                <label key={field} className="grid min-w-0 gap-1.5 text-sm font-medium">
                  {field === "quantity" ? "Quantity" : label}{field !== "expectedQuantity" && " *"}
                  <Input type="number" step={1} min={field === "quantity" ? 1 : 0}
                    max={field === "quantity" ? product?.availableQuantity : 2147483647}
                    aria-label={`${label} for ${product?.name ?? `product ${index + 1}`}`}
                    required={field !== "expectedQuantity"} value={row[field] ?? ""}
                    onChange={e => update({ [field]: !e.target.value && field === "expectedQuantity" ? undefined : Number(e.target.value) })}
                  />
                </label>
              ));
              return (
                <div key={row.key} className="min-w-0 space-y-3 rounded-xl border p-4">
                  {!outgoing && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-xs font-medium">Product {index + 1}</span>
                      {remove}
                    </div>
                  )}
                  <div className={outgoing ? "grid grid-cols-[minmax(0,1fr)_6rem] gap-3" : ""}>
                    <div className="min-w-0 space-y-1.5">
                      <Label htmlFor={`product-${row.key}`}>Product *</Label>
                      {outgoing ? (
                        <select required id={`product-${row.key}`} aria-label={`Product ${index + 1}`} className={selectClass}
                          value={row.productId} onChange={e => update(newItem(e.target.value))}>
                          <option value="">Choose a product</option>
                          {choices.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      ) : (
                        <Combobox id={`product-${row.key}`} value={row.productId}
                          placeholder="Search and select product" searchPlaceholder="Search products"
                          options={choices.map(p => ({ value: p.id, label: p.name, description: p.unit }))}
                          onChange={id => update({ productId: id ?? "" })} disabled={save.saving} />
                      )}
                    </div>
                    {outgoing && quantities}
                  </div>
                  {outgoing ? (
                    <p className="text-muted-foreground text-xs">
                      {product ? `${product.availableQuantity} ${product.unit} available` : "Select a product to see available stock"}
                    </p>
                  ) : (
                    <>
                      <FormRow cols={2}>{quantities}</FormRow>
                      <p aria-live="polite" className={`text-xs font-medium ${!matches ? "text-destructive" : total ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
                        {!matches ? `Expected ${row.expectedQuantity}, accounted for ${total}. Check the quantities.`
                          : !total ? "Enter the quantities received, damaged or missing."
                          : row.expectedQuantity == null ? `${total} accounted for` : `All ${total} accounted for`}
                      </p>
                    </>
                  )}
                  <div className="flex items-center gap-2">
                    <Input placeholder="Item note (optional)" aria-label={`Notes for product ${index + 1}`}
                      value={row.note} maxLength={2000} onChange={e => update({ note: e.target.value })} />
                    {outgoing && remove}
                  </div>
                </div>
              );
            })}

            <Button
              type="button"
              variant="outline"
              disabled={
                rows.length >=
                Math.min(100, products.length)
              }
              onClick={() =>
                setRows((items) => [
                  ...items,
                  {
                    key: nextKey.current++,
                    ...newItem(),
                  },
                ])
              }
            >
              Add product
            </Button>
          </FormSection>

          {!outgoing && (
            <FormSection title="Transfer summary" className="border-t pt-5">
              <dl className="bg-muted/60 grid grid-cols-2 gap-4 rounded-xl p-4 sm:grid-cols-4">
                {Object.entries({
                  Products: rows.filter(row => row.productId).length,
                  Received: rows.reduce((n, row) => n + row.receivedQuantity, 0),
                  Damaged: rows.reduce((n, row) => n + row.damagedQuantity, 0),
                  Missing: rows.reduce((n, row) => n + row.missingQuantity, 0),
                }).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground text-xs">{label}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="space-y-1.5">
                <Label htmlFor="transfer-note">Notes (optional)</Label>
                <Textarea id="transfer-note" name="note" maxLength={2000} />
              </div>
            </FormSection>
          )}
        </fieldset>

        {saved && (
          <p role="status" className="text-sm">
            <Link
              className="text-primary underline underline-offset-4"
              href={`/stock-${outgoing ? "out" : "in"}/${saved.id}`}
            >
              View {saved.referenceNumber}
            </Link>
          </p>
        )}

        {save.error && (
          <p
            className="text-destructive text-sm"
            role="alert"
          >
            {save.error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Button asChild variant="outline">
            <Link href="/reports/transfers">
              Transfer history
            </Link>
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={save.saving}
            >
              Cancel
            </Button>
          )}

          <Button

            disabled={save.saving || !products.length}
          >
            {save.saving
              ? "Saving…"
              : outgoing
                ? "Save & Dispatch"
                : "Receive transfer"}
          </Button>
        </div>
      </form>

      {/* Transfer Out Confirmation */}
      <AlertDialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open) setConfirmation(null);
        }}
      >
        <AlertDialogContent className="rounded-[16px]">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Dispatch this transfer?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Dispatch will deduct the selected quantities
              from Main Warehouse.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>
              Back
            </AlertDialogCancel>

            <AlertDialogAction
              type="button"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => {
                if (confirmation) {
                  void persist(confirmation);
                }
              }}
            >
              Confirm dispatch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
