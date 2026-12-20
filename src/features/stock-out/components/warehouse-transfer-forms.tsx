
"use client";

import { useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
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

const cell = "p-2 text-left align-middle";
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
        maxLength={200}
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
          className="space-y-6"
        >
          <FormSection title="Transfer information">
            <FormRow cols={2}>
              <div className="space-y-1.5">
                <Label htmlFor="transfer-reference">
                  Transfer reference
                </Label>

                <Input
                  id="transfer-reference"
                  readOnly
                  value={
                    saved?.referenceNumber ??
                    "Generated on save"
                  }
                />
              </div>

              <Field
                name="date"
                label="Transfer date"
                type="date"
                defaultValue={clock.date}
                required
              />

              <TransferTime clock={clock} />

              {outgoing ? (
                <>
                  <Field
                    name="warehouse"
                    label="From warehouse"
                    defaultValue={mainWarehouse}
                    readOnly
                  />

                  <Field
                    name="destinationStoreName"
                    label="To store"
                    required
                  />

                  <Field
                    name="reason"
                    label="Transfer reason"
                  />
                </>
              ) : (
                <>
                  <Field
                    name="sourceStoreName"
                    label="From store"
                    required
                  />

                  <Field
                    name="warehouse"
                    label="To warehouse"
                    defaultValue={mainWarehouse}
                    readOnly
                  />
                </>
              )}
            </FormRow>

            <div className="space-y-1.5">
              <Label htmlFor="transfer-note">
                Notes
              </Label>

              <Textarea
                id="transfer-note"
                name="note"
                maxLength={2000}
              />
            </div>
          </FormSection>

          {outgoing && (
            <>
              <FormSection title="Recipient information">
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

              <FormSection title="Driver and vehicle information">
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

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    {[
                      "Product",
                      "Unit",
                      ...(outgoing ? ["Available"] : []),
                      ...quantityFields.map(([, label]) => label),
                      "Notes",
                      "Action",
                    ].map((label) => (
                      <th
                        key={label}
                        className={cell}
                        scope="col"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => {
                    const product = products.find(
                      (item) => item.id === row.productId,
                    );

                    const update = (
                      patch: Partial<Item>,
                    ) =>
                      setRows((items) =>
                        items.map((item) =>
                          item.key === row.key
                            ? { ...item, ...patch }
                            : item,
                        ),
                      );

                    return (
                      <tr
                        className="border-b"
                        key={row.key}
                      >
                        <td className={cell}>
                          <select
                            required
                            aria-label={`Product ${index + 1}`}
                            className={`${selectClass} min-w-40`}
                            value={row.productId}
                            onChange={(event) =>
                              update(
                                newItem(event.target.value),
                              )
                            }
                          >
                            <option value="">
                              Choose a product
                            </option>

                            {products
                              .filter(
                                (item) =>
                                  item.id === row.productId ||
                                  !rows.some(
                                    (other) =>
                                      other.productId === item.id,
                                  ),
                              )
                              .map((item) => (
                                <option
                                  key={item.id}
                                  value={item.id}
                                >
                                  {item.name}
                                </option>
                              ))}
                          </select>
                        </td>

                        <td className={cell}>
                          {product?.unit ?? "—"}
                        </td>

                        {outgoing && (
                          <td className={cell}>
                            {product?.availableQuantity ?? "—"}
                          </td>
                        )}

                        {quantityFields.map(
                          ([field, label]) => (
                            <td
                              className={cell}
                              key={field}
                            >
                              <Input
                                className="min-w-20"
                                aria-label={`${label} for ${product?.name ?? `product ${index + 1}`}`}
                                type="number"
                                step={1}
                                min={
                                  field === "quantity" ? 1 : 0
                                }
                                max={
                                  field === "quantity"
                                    ? product?.availableQuantity
                                    : 2147483647
                                }
                                required={
                                  field !== "expectedQuantity"
                                }
                                value={row[field] ?? ""}
                                onChange={(event) =>
                                  update({
                                    [field]:
                                      event.target.value === "" &&
                                      field === "expectedQuantity"
                                        ? undefined
                                        : Number(
                                            event.target.value,
                                          ),
                                  })
                                }
                              />
                            </td>
                          ),
                        )}

                        <td className={cell}>
                          <Input
                            className="min-w-28"
                            aria-label={`Notes for product ${index + 1}`}
                            value={row.note}
                            maxLength={2000}
                            onChange={(event) =>
                              update({
                                note: event.target.value,
                              })
                            }
                          />
                        </td>

                        <td className={cell}>
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={rows.length < 2}
                            onClick={() =>
                              setRows((items) =>
                                items.filter(
                                  (item) => item.key !== row.key,
                                ),
                              )
                            }
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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
              Back
            </Button>
          )}

          <Button
            className="bg-[#2563EB] text-white hover:bg-blue-700"
            disabled={save.saving || !products.length}
          >
            {save.saving
              ? "Saving…"
              : outgoing
                ? "Save & Dispatch"
                : "Save"}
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
              className="bg-[#16A34A] text-white hover:bg-green-700"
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
