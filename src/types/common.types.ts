/**
 * Shared, cross-cutting domain primitives.
 */

export type ID = string;

export type EntityStatus = "active" | "inactive";

export interface BaseEntity {
  id: ID;
  createdAt: string;
  updatedAt: string;
}

/** Minimal reference to another entity (used in nested API payloads). */
export interface NamedRef {
  id: ID;
  name: string;
}

export interface Option<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

export type SortOrder = "asc" | "desc";

export interface SortState {
  key: string;
  order: SortOrder;
}

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface ApiDateRange {
  from?: string;
  to?: string;
}

/** Generic key/value record used by report exports. */
export type ReportRecord = Record<string, unknown>;

export interface SummaryItem {
  label: string;
  value: string;
}
