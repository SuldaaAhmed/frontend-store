"use client";

import * as React from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import type { LucideIcon } from "lucide-react";
import { Eye, EyeOff } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

/* ------------------------------------------------------------------ */
/* Core                                                                */
/* ------------------------------------------------------------------ */

/**
 * Every field component is generic over the form values so `name` is typed
 * (`FieldPath<T>`). Inside the renderer we switch to an "erased" field shape
 * (value: any) — the generic path types add nothing once we hand values to
 * plain DOM inputs.
 */
type ErasedField = {
  value: unknown;
  name: string;
  onChange: (...event: unknown[]) => void;
  onBlur: (...event: unknown[]) => void;
  ref: React.Ref<unknown>;
};

function erase(field: unknown): ErasedField {
  return field as ErasedField;
}

export interface BaseFieldProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  className?: string;
}

interface FieldShellProps {
  id: string;
  label?: React.ReactNode;
  required?: boolean;
  description?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

function FieldShell({ id, label, required, description, error, className, children }: FieldShellProps) {
  return (
    <div className={cn("min-w-0 space-y-2 wrap-anywhere", className)}>
      {label !== undefined && label !== null && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p className="text-destructive text-xs font-medium" role="alert">
          {error}
        </p>
      ) : description ? (
        <p className="text-muted-foreground text-xs">{description}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Text / number / password                                            */
/* ------------------------------------------------------------------ */

type InputElementProps = Omit<
  React.ComponentProps<typeof Input>,
  "name" | "className" | "value" | "onChange" | "onBlur" | "ref" | "defaultValue"
>;

export type TextFieldProps<TFieldValues extends FieldValues = FieldValues> = BaseFieldProps<TFieldValues> &
  InputElementProps;

export function TextField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  ...inputProps
}: TextFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <Input
              id={id}
              name={id}
              {...inputProps}
              value={(f.value as string | number | undefined) ?? ""}
              onChange={f.onChange as React.ChangeEventHandler<HTMLInputElement>}
              onBlur={f.onBlur as React.FocusEventHandler<HTMLInputElement>}
              ref={f.ref as React.Ref<HTMLInputElement>}
              aria-invalid={fieldState.invalid || undefined}
            />
          </FieldShell>
        );
      }}
    />
  );
}

export interface NumberFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  suffix?: string;
  prefix?: string;
  disabled?: boolean;
  /** Allow an empty value (represented as `undefined`). */
  allowEmpty?: boolean;
}

export function NumberField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  min,
  max,
  step = 1,
  placeholder,
  suffix,
  prefix,
  disabled,
  allowEmpty = false,
}: NumberFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        const raw = f.value;
        const display = raw === undefined || raw === null ? "" : String(raw);
        const commit = (value: number | undefined) => {
          (f.onChange as (value: number | undefined) => void)(value);
        };
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <div className="relative">
              {prefix && (
                <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm">
                  {prefix}
                </span>
              )}
              <Input
                id={id}
                name={id}
                type="number"
                inputMode="decimal"
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                placeholder={placeholder}
                aria-invalid={fieldState.invalid || undefined}
                className={cn(prefix && "pl-9", suffix && "pr-14")}
                value={display}
                onBlur={f.onBlur as React.FocusEventHandler<HTMLInputElement>}
                ref={f.ref as React.Ref<HTMLInputElement>}
                onChange={(event) => {
                  const text = event.target.value;
                  if (text === "") {
                    commit(allowEmpty ? undefined : (min ?? 0));
                    return;
                  }
                  const parsed = Number(text);
                  commit(Number.isFinite(parsed) ? parsed : undefined);
                }}
              />
              {suffix && (
                <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs">
                  {suffix}
                </span>
              )}
            </div>
          </FieldShell>
        );
      }}
    />
  );
}

export interface PasswordFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  placeholder?: string;
  autoComplete?: string;
}

export function PasswordField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  placeholder = "••••••••",
  autoComplete = "new-password",
}: PasswordFieldProps<TFieldValues>) {
  const [visible, setVisible] = React.useState(false);
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <div className="relative">
              <Input
                id={id}
                name={id}
                type={visible ? "text" : "password"}
                autoComplete={autoComplete}
                placeholder={placeholder}
                value={(f.value as string | undefined) ?? ""}
                onChange={f.onChange as React.ChangeEventHandler<HTMLInputElement>}
                onBlur={f.onBlur as React.FocusEventHandler<HTMLInputElement>}
                ref={f.ref as React.Ref<HTMLInputElement>}
                aria-invalid={fieldState.invalid || undefined}
                className="pr-10"
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((v) => !v)}
                className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex items-center px-3 cursor-pointer"
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </FieldShell>
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Textarea                                                            */
/* ------------------------------------------------------------------ */

export interface TextareaFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  maxLength?: number;
}

export function TextareaField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  placeholder,
  rows = 3,
  disabled,
  maxLength,
}: TextareaFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <Textarea
              id={id}
              name={id}
              rows={rows}
              disabled={disabled}
              maxLength={maxLength}
              placeholder={placeholder}
              value={(f.value as string | null | undefined) ?? ""}
              onChange={f.onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
              onBlur={f.onBlur as React.FocusEventHandler<HTMLTextAreaElement>}
              ref={f.ref as React.Ref<HTMLTextAreaElement>}
              aria-invalid={fieldState.invalid || undefined}
            />
          </FieldShell>
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Select / combobox                                                   */
/* ------------------------------------------------------------------ */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  options: readonly SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  /** Treat this option as "no value" (stored as `undefined`). */
  emptyValue?: string;
}

export function SelectField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  options,
  placeholder = "Select…",
  disabled,
  emptyValue,
}: SelectFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        const value = f.value === undefined || f.value === null ? "" : String(f.value);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <Select
              value={value}
              disabled={disabled}
              onValueChange={(next) => {
                const resolved = emptyValue && next === emptyValue ? undefined : next;
                (f.onChange as (value: string | undefined) => void)(resolved);
              }}
            >
              <SelectTrigger id={id} className="w-full" aria-invalid={fieldState.invalid || undefined}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldShell>
        );
      }}
    />
  );
}

export interface ComboboxFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  loading?: boolean;
}

export function ComboboxField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  options,
  placeholder = "Select…",
  searchPlaceholder,
  emptyText,
  disabled,
  loading,
}: ComboboxFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <Combobox
              id={id}
              options={options}
              value={(f.value as string | null | undefined) ?? null}
              onChange={(value) => (f.onChange as (value: string | undefined) => void)(value)}
              placeholder={loading ? "Loading…" : placeholder}
              searchPlaceholder={searchPlaceholder}
              emptyText={emptyText ?? (loading ? "Loading options…" : "No results found.")}
              disabled={disabled || loading}
              aria-invalid={fieldState.invalid || undefined}
            />
          </FieldShell>
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Boolean / choice                                                    */
/* ------------------------------------------------------------------ */

export interface ToggleFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  disabled?: boolean;
}

export function SwitchField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  className,
  disabled,
}: ToggleFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <div className={cn("flex flex-wrap items-start justify-between gap-3 rounded-lg border p-3", className)}>
            <div className="space-y-1">
              {label && <Label htmlFor={id}>{label}</Label>}
              {description && <p className="text-muted-foreground text-xs">{description}</p>}
              {fieldState.error && (
                <p className="text-destructive text-xs font-medium">{fieldState.error.message}</p>
              )}
            </div>
            <Switch
              id={id}
              checked={Boolean(f.value)}
              disabled={disabled}
              onCheckedChange={(checked) => (f.onChange as (value: boolean) => void)(checked)}
              aria-invalid={fieldState.invalid || undefined}
            />
          </div>
        );
      }}
    />
  );
}

export function CheckboxField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  className,
  disabled,
}: ToggleFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <div className={cn("flex items-start gap-3", className)}>
            <Checkbox
              id={id}
              checked={Boolean(f.value)}
              disabled={disabled}
              onCheckedChange={(checked) => (f.onChange as (value: boolean) => void)(checked === true)}
              aria-invalid={fieldState.invalid || undefined}
              className="mt-0.5"
            />
            <div className="grid gap-1">
              <Label htmlFor={id} className="font-normal">
                {label}
              </Label>
              {description && <p className="text-muted-foreground text-xs">{description}</p>}
              {fieldState.error && (
                <p className="text-destructive text-xs font-medium">{fieldState.error.message}</p>
              )}
            </div>
          </div>
        );
      }}
    />
  );
}

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
}

export interface RadioGroupFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  options: RadioOption[];
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
}

export function RadioGroupField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  options,
  orientation = "vertical",
  disabled,
}: RadioGroupFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <RadioGroup
              value={(f.value as string | undefined) ?? ""}
              onValueChange={(value) => (f.onChange as (value: string) => void)(value)}
              disabled={disabled}
              className={cn(orientation === "horizontal" && "flex flex-wrap gap-4")}
            >
              {options.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={`${id}-${option.value}`}
                  className="hover:bg-accent/50 flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-medium has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5"
                >
                  <RadioGroupItem value={option.value} id={`${id}-${option.value}`} className="mt-0.5" />
                  <span className="space-y-1">
                    <span className="block text-sm font-medium">{option.label}</span>
                    {option.description && (
                      <span className="text-muted-foreground block text-xs">{option.description}</span>
                    )}
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </FieldShell>
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Date                                                                */
/* ------------------------------------------------------------------ */

export interface DateFieldProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseFieldProps<TFieldValues> {
  placeholder?: string;
  disabled?: boolean;
  disabledDays?: Matcher | Matcher[];
  captionLayout?: "label" | "dropdown";
}

export function DateField<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  required,
  className,
  placeholder,
  disabled,
  disabledDays,
  captionLayout,
}: DateFieldProps<TFieldValues>) {
  const id = String(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const f = erase(field);
        return (
          <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            error={fieldState.error?.message}
            className={className}
          >
            <DatePicker
              id={id}
              value={(f.value as Date | null | undefined) ?? null}
              onChange={(date) => (f.onChange as (value: Date | undefined) => void)(date)}
              placeholder={placeholder}
              disabled={disabled}
              disabledDays={disabledDays}
              captionLayout={captionLayout}
              aria-invalid={fieldState.invalid || undefined}
            />
          </FieldShell>
        );
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */

export function FormSection({
  title,
  description,
  icon: Icon,
  children,
  className,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section data-slot="form-section" className={cn("space-y-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            {Icon && <Icon className="text-muted-foreground size-4" />}
            {title}
          </h3>
          {description && <p className="text-muted-foreground text-xs">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function FormRow({
  children,
  cols = 2,
  className,
}: {
  children: React.ReactNode;
  cols?: 1 | 2 | 3 | 4;
  className?: string;
}) {
  const colsClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
  }[cols];
  return <div className={cn("grid min-w-0 gap-4", colsClass, className)}>{children}</div>;
}

export interface FormActionsProps {
  onCancel?: () => void;
  submitLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  isSubmitting?: boolean;
  submitDisabled?: boolean;
  extra?: React.ReactNode;
  className?: string;
}

export function FormActions({
  onCancel,
  submitLabel = "Save changes",
  cancelLabel = "Cancel",
  isSubmitting = false,
  submitDisabled = false,
  extra,
  className,
}: FormActionsProps) {
  return (
    <div
      data-slot="form-actions"
      className={cn(
        "flex flex-col-reverse gap-2 border-t bg-background py-3 sm:sticky sm:bottom-0 sm:z-10 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-center gap-2">{extra}</div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {cancelLabel}
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting || submitDisabled}>
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </div>
  );
}

export function FormDivider({ label }: { label?: React.ReactNode }) {
  if (!label) return <Separator />;
  return (
    <div className="flex items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-muted-foreground text-xs">{label}</span>
      <Separator className="flex-1" />
    </div>
  );
}
