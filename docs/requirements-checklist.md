# PDF Requirements Checklist — Store Management System Frontend Implementation Plan

Source of truth: `Store_Management_System_Frontend_Implementation_Plan_Somali.pdf` (16 pages, 22 steps).
Maintained through implementation; the audit at the bottom is the Phase 5 result.

**Status legend** — ✅ implemented & verified · ➖ conditional ("haddii API-gu bixiyo") not provided by the backend · ⏸ paused: depends on the real backend the user will supply (decision of 2 Dec 2026)

## Clarification decisions (asked before implementation, answered by the user)

| # | Conflict / gap | Decision |
| --- | --- | --- |
| 1 | PDF assumes an existing real backend (API routes + Prisma schema + PostgreSQL) whose enums must be verified; the repo only contains the in-memory mock API with different enum values | **User will provide the real backend / `prisma/schema.prisma`.** All enum/state-machine alignment is paused until those files are in the repo; nothing was guessed. |
| 2 | Product/category/stock-movement forms carried fields the PDF excludes (SKU, barcode, description, prices, reorder qty, location, supplier, category description, customer country) | **Strip to the PDF field lists.** Done — see GEN-05/06, ST08-02, ST09-01/02, ST10-01. |
| 3 | PDF step 06 names a "Control" nav group; the sidebar had "Insights" (Reports, Activity Logs) | **Rename Insights → Control**, same membership. |
| 4 | PDF step 02 asks for a UI demo page but gives no route | **Dev-only route `/dev/ui`** — 404 in production (verified). |

## A. Scope & principles (p.2)

| ID | Requirement | Page | Location | Status |
| --- | --- | --- | --- | --- |
| GEN-01 | Frontend lives in the same Next.js project; existing `src/app/api/v1` routes, Prisma schema, DB and business logic are not deleted or modified | 2 | repo root | ⏸ frontend side done; the real API routes / Prisma schema / DB are not in the repo yet (mock API is the interim backend) |
| GEN-02 | In scope: auth, dashboard, products, categories, customers, users, roles, permissions, inventory, stock in/out, deliveries, verification, reservations, adjustments, damaged products, notifications, activity logs, store settings, operational reports, PDF/print | 2 | all modules | ✅ |
| GEN-03 | Responsive design, search, filters, pagination, validation, loading/error states, permission-aware UI | 2 | all modules | ✅ |
| GEN-04 | Out of scope: NO Finance/Expenses/Sales, Supplier/Purchase, Brand, multi-store | 2 | — | ✅ none present |
| GEN-05 | Product fields: name, category, unit, minimumStock, status. No image, barcode, product code, description | 2 | products feature | ✅ form/table/details show only these (+ read-only stock summary); SKU/barcode/description/prices/reorder/location/supplier removed everywhere; stock in/out price inputs removed (PDF lists none) |
| GEN-06 | Category fields: name + status only; no image/description | 2 | categories feature | ✅ |
| GEN-07 | Stock In follows the backend and the Received-only rule | 2 | stock-in feature | ⏸ waiting for real backend (mock has pending/completed/cancelled) |
| GEN-08 | Stock Out types: CUSTOMER, CASH_CUSTOMER, SAMPLE, TRANSFER_OUT | 2 | stock-out feature | ⏸ waiting for real backend (mock has 5 lowercase types) |
| GEN-09 | Delivery record created by backend on Stock Out save when Delivery Staff is selected; statuses ON_DELIVERY, DELIVERED, NOT_DELIVERED | 2 | deliveries feature | ⏸ auto-creation verified against mock; status values waiting for real backend |
| GEN-10 | Backend is source of truth for stock, permissions, validation, transactions | 2 | services/hooks | ✅ no client-side stock mutation |
| GEN-11 | Before each service: verify API route, method, query/body, response, error shape — never guess | 2 | services | ✅ verified against the API present (mock); to be re-verified against the real backend |
| GEN-12 | Frontend types match the real schema/response | 2 | types | ✅ vs current API; out-of-scope fields kept as optional, never rendered |
| GEN-13 | Each step: code → test → review → checkpoint | 2 | process | ✅ |
| GEN-14 | Module method (10 sub-steps) | 2 | process | ✅ |
| GEN-15 | Feature module layout `features/[module]/{components,hooks,schemas,types,index.ts}`; no placeholders, no duplicate hooks | 2 | features | ✅ |

## B. Steps 01–22

### Step 01 — Dependencies & project audit (p.4)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST01-01 | Read package.json, tsconfig, next.config, prisma.config.ts, src/; verify Next/Tailwind/shadcn compatibility | root configs | ✅ |
| ST01-02 | Verify existing API routes compile | `src/app/api/v1` | ✅ |
| ST01-03 | Required packages: React Query, fetch/Axios, RHF, Zod, resolver, shadcn/ui, Lucide, Recharts | package.json | ✅ |
| ST01-04 | `npm run dev` + `npm run build` baseline recorded | — | ✅ lint 0/0, tsc 0, build ✓ |

### Step 02 — Global CSS & UI foundation (p.4)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST02-01 | Font, colors, spacing, radius, shadows, focus styles; Tailwind tokens | `src/app/globals.css` | ✅ |
| ST02-02 | Primitives: Button, Input, Label, Select, Dialog, Dropdown, Table, Card, Badge, Tabs, Sheet, Skeleton, Tooltip, Calendar/Date picker, Pagination, Toast | `src/components/ui/*`, sonner Toaster | ✅ |
| ST02-03 | Light theme first; dark theme optional later | theme provider | ✅ |
| ST02-04 | Demo page testing form, dialog, table, toast | `src/app/(dashboard)/dev/ui/` | ✅ dev-only (`next dev`): form+validation, dialog form, sortable table w/ empty & loading states, toasts, tabs, tooltip, skeleton, pagination — production answers 404 (proxy guard + `notFound()`), verified on `next start` |
| ST02-05 | Keyboard focus, labels, contrast; consistent UI; clean console | — | ✅ |

### Step 03 — API client & providers (p.5)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST03-01 | Single API client with same-origin base URL, credentials, JSON headers, error normalization | `src/lib/api-client.ts` | ✅ |
| ST03-02 | Auth mechanism verified (not guessed); no secrets in frontend | `src/lib/auth.ts` | ✅ |
| ST03-03 | React Query provider + defaults; app provider combining query/theme/toast | `src/providers/*` | ✅ |
| ST03-04 | API response/error types + endpoint constants | `src/types/api.types.ts`, `src/lib/api-endpoints.ts` | ✅ |
| ST03-05 | Test GET and 400/401/403/404/500 shapes | mock router | ✅ uniform envelope (400 verified again this round) |

### Step 04 — Authentication & Login (p.5)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST04-01 | Login form with validation, pending state, error messages; connected to the real login endpoint | `features/auth/components/login-form.tsx`, `schemas/login.schema.ts` | ✅ |
| ST04-02 | Current-user/session check, logout, auth provider | `hooks/use-auth.ts`, `services/auth.service.ts`, `providers/auth-provider.tsx` | ✅ |
| ST04-03 | Protected route guard; middleware/proxy per Next version (Next 16 → `proxy.ts`) | `src/proxy.ts` | ✅ (307 → `/login?redirect=…` verified in production build) |
| ST04-04 | Session expiry → back to login | 401 → `UNAUTHORIZED_EVENT` | ✅ |
| ST04-05 | `(auth)/layout.tsx`, `login/page.tsx` | `src/app/(auth)` | ✅ |

### Step 05 — Dashboard layout (p.6)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST05-01 | `(dashboard)/layout.tsx` + dashboard shell | `src/app/(dashboard)/layout.tsx`, `components/layout/dashboard-shell.tsx` | ✅ |
| ST05-02 | Page header, breadcrumbs, module container | `page-header.tsx`, `breadcrumb-nav.tsx`, `shared/module-page-container.tsx` | ✅ |
| ST05-03 | loading/error boundaries + not-found | `(dashboard)/{loading,error,not-found}.tsx` | ✅ |

### Step 06 — Sidebar & Topbar (p.6)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST06-01 | Nav groups: Overview, Catalog, Inventory, Operations, Control, Administration | `src/lib/navigation.ts` | ✅ "Insights" renamed to "Control" (Reports, Activity Logs) |
| ST06-02 | Active-route highlighting, collapsible menu, mobile sheet/drawer | `app-sidebar.tsx`, `sidebar-nav.tsx`, `sidebar-menu.tsx`, `mobile-sidebar.tsx` | ✅ |
| ST06-03 | Topbar: global search, notifications, breadcrumb/title, user menu | `topbar.tsx`, `command-menu.tsx`, `user-menu.tsx`, `sidebar-user.tsx` | ✅ |
| ST06-04 | Nav items limited by permissions | `src/lib/permissions.ts`, `sidebar-nav.tsx` | ✅ |

### Step 07 — Dashboard (p.7)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST07-01 | Connect to existing summary endpoint | `services/dashboard.service.ts`, `hooks/use-dashboard.ts` | ✅ |
| ST07-02 | Cards: total products/categories/customers, available stock, low stock, out of stock (if API provides) | `features/dashboard/components/summary-cards.tsx` | ✅ exactly these cards (API provides no category count → not shown); inventory-value / stock-in-out-today / deliveries / approval cards removed as not listed |
| ST07-03 | Charts: stock overview / movement | `inventory-summary.tsx` (Recharts) | ✅ |
| ST07-04 | Widgets: recent Stock In, Stock Out and activity | `recent-movements.tsx` (new), `recent-activities.tsx` | ✅ added the two missing widgets (backend-sorted, newest first) |
| ST07-05 | Date filters wired to backend-supported query params | dashboard chart period selector | ✅ chart period (7/14/30/90 d) → `GET /inventory/summary?days=`; the summary endpoint accepts no date params, so the cards are not date-filtered (no fake filter) |
| ST07-06 | Empty/loading/error; numbers match API; mobile | — | ✅ |

### Step 08 — Categories (p.7)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST08-01 | List: name, status (+ product-count metadata); search, pagination/status filter | `features/categories/components/*` | ✅ |
| ST08-02 | Create/edit: name + status ONLY; no image/description | `category-form.tsx`, `schemas/category.schema.ts` | ✅ description removed |
| ST08-03 | Confirm dialog on deactivate/delete following backend behavior | category dialog | ✅ |
| ST08-04 | Tests: duplicate name, products attached, validation, permissions | mock | ✅ create/get/update/delete verified (mock category-create id bug fixed) |

### Step 09 — Products (p.8)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST09-01 | List: name, category, unit, minimum stock, status (+ stock summary) | `product-table.tsx` | ✅ SKU/price columns removed |
| ST09-02 | Create/edit: name, categoryId, unit, minimumStock, status only | `product-form.tsx`, `schemas/product.schema.ts` | ✅ create/update verified with exactly these fields (stock starts at 0 and changes only via Stock In) |
| ST09-03 | Details + product history | `product-details.tsx`, `product-history.tsx` | ✅ (details show only in-scope fields + stock snapshot) |
| ST09-04 | Search/filter/pagination | — | ✅ |
| ST09-05 | Tests: category select, min-stock validation, duplicates, history vs API | mock | ✅ |

### Step 10 — Customers (p.8)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST10-01 | Fields: fullName, phone, optional email, optional address/city, customerType, status, registrationDate, notes — as schema/API allows | `customer.types.ts`, `customer-form.tsx` | ✅ phone required, email optional, address/city optional, country removed, registration date shown from API |
| ST10-02 | List/create/edit/details/history | `features/customers/components/*` | ✅ |
| ST10-03 | Search name/phone + filters | — | ✅ |
| ST10-04 | Customer type INDIVIDUAL/BUSINESS | `CustomerType` | ✅ (values follow the API) |

### Step 11 — Users, Roles & Permissions (p.9)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST11-01 | Users list/create/edit/status/password as APIs allow | `features/users/*`, `services/users.service.ts` | ✅ |
| ST11-02 | Roles list/create/edit + role-permission assignment | `features/roles/*` | ✅ |
| ST11-03 | Permissions page shows backend permissions | `features/permissions/*`, `hooks/use-permissions.ts` | ✅ |
| ST11-04 | Actions limited by role/permission; backend authorization mandatory | `PermissionGuard`, mock | ✅ |

### Step 12 — Inventory (p.9)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST12-01 | Overview table + product stock details; history/movements; low/out-of-stock lists; search/filters to API; balance from backend | `features/inventory/*`, `services/inventory.service.ts` | ✅ SKU / valuation / reorder / location columns removed (out-of-scope product fields) |

### Step 13 — Stock In (p.10)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST13-01 | List + details; New Stock / Customer Return / Transfer In forms | `features/stock-in/*` | ⏸ three-type split to be confirmed against the real backend (mock has 4 types) |
| ST13-02 | Multi-item entry if request schema supports | — | ➖ current schema is single-item |
| ST13-03 | Follow Received-only rule and backend enum/status | — | ⏸ waiting for real backend |
| ST13-04 | Tests: positive qty, inactive product, return requirements, transfer fields, stock balance, double-submit prevention | — | ✅ (except status rule, ST13-03) |
| ST13-05 | Price fields are not part of Stock In (PDF lists none) | `stock-in-form/table/details` | ✅ unit cost / total removed |

### Step 14 — Stock Out (p.10)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST14-01 | Customer form | `stock-out-form.tsx` | ✅ (current API type `credit_sale`) |
| ST14-02 | Cash Customer: cashCustomerName + cashCustomerPhone | — | ⏸ waiting for real backend schema |
| ST14-03 | Sample: taken by + given to | — | ⏸ waiting for real backend schema |
| ST14-04 | Transfer Out: destination store/contact/reference + optional receipt fields | — | ⏸ waiting for real backend schema |
| ST14-05 | Delivery Staff selector; backend creates Delivery when selected | `DeliveryStaffField` | ✅ |
| ST14-06 | Exactly four types CUSTOMER, CASH_CUSTOMER, SAMPLE, TRANSFER_OUT | `STOCK_OUT_TYPES` | ⏸ waiting for real backend |
| ST14-07 | List + details; shortage handling; stock balance | — | ✅ |
| ST14-08 | Price fields are not part of Stock Out (PDF lists none) | `stock-out-form/table/details` | ✅ unit price / total removed |

### Step 15 — Deliveries (p.11)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST15-01 | List + details showing staff, recipient/customer, products/quantity, timestamps | `features/deliveries/*` | ✅ (SKU line removed) |
| ST15-02 | Status update: ON_DELIVERY, DELIVERED, NOT_DELIVERED | `DELIVERY_STATUSES` | ⏸ waiting for real backend |
| ST15-03 | Delivery Staff list/create/edit/status; one staff → many deliveries | `deliveries/delivery-staff` | ✅ |

### Step 16 — Stock Verification (p.11)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST16-01 | List/create/details; items: product, system qty, counted qty, difference | `features/verification/*` | ✅ (SKU column removed) |
| ST16-02 | Statuses DRAFT, REVIEWED, APPROVED, CANCELLED per backend state machine | `VERIFICATION_STATUSES` | ⏸ waiting for real backend |
| ST16-03 | Approve / cancel actions with confirmation; stock impact handled by backend | — | ⏸ waiting for real backend |

### Step 17 — Reservations (p.12)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST17-01 | List/create/details; choose products + quantities; available/reserved stock from backend | `features/reservations/*` | ✅ |
| ST17-02 | Statuses ACTIVE, COMPLETED, CANCELLED | `RESERVATION_STATUSES` | ⏸ waiting for real backend |
| ST17-03 | Complete / cancel actions; qty validation; oversubscription | — | ⏸ actions waiting for real backend; validation ✅ |

### Step 18 — Adjustments (p.12)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST18-01 | List/create/details; items + reasons as schema/API; stock never changed in browser | `features/adjustments/*` | ✅ |
| ST18-02 | Statuses DRAFT, APPROVED, CANCELLED | `ADJUSTMENT_STATUSES` | ⏸ waiting for real backend |
| ST18-03 | Approve / cancel + audit details | — | ⏸ waiting for real backend |

### Step 19 — Damaged Products (p.13)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST19-01 | List/create/details; product, quantity, date, reason/note per schema; status/resolution only if backend supports; no second stock deduction in frontend | `features/damaged-products/*` | ✅ (price-derived "estimated loss" removed) |

### Step 20 — Notifications & Activity Logs (p.13)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST20-01 | Notifications list, unread/read, mark-as-read; bell count; no fake data | `features/notifications/*` | ✅ |
| ST20-02 | Activity logs table + filters; actor/action/entity/time/metadata | `features/activity-logs/*` | ✅ |

### Step 21 — Reports & PDF (p.14)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST21-01 | Overview + Inventory, Stock In, Stock Out, Deliveries, Verification, Adjustments, Damaged Products; date range/filters to backend | `(dashboard)/reports/*`, `features/reports/*`, `hooks/use-reports.ts`, `services/reports.service.ts` | ✅ |
| ST21-02 | PDF: title, generated date, filters, rows, page numbers, footer; print preview + download; matches screen | `src/lib/pdf-utils.ts`, `shared/pdf-preview.tsx`, `print-button.tsx` | ✅ verified by code inspection: title + subtitle, meta block (period, generated, status filter), same rows/columns as the table, footer "Generated <date> · Page N" on every page |
| ST21-03 | No sales/financial reports | — | ✅ |

### Step 22 — Settings, security & final QA (p.14)
| ID | Requirement | Location | Status |
| --- | --- | --- | --- |
| ST22-01 | Store/profile settings fields the backend supports; notification preferences if endpoint exists | `features/settings/*`, `services/settings.service.ts` | ✅ |
| ST22-02 | Review role/permission matrix; accessibility, responsive, error/loading states | — | ✅ |
| ST22-03 | Run lint, tsc, production build, end-to-end regression; check secrets/env/cookies/auth | — | ✅ lint 0/0 · tsc 0 · build ✓ · 63 pages 200 on `next start` · `/dev/ui` 404 in production · unauthenticated → login |
| ST22-04 | Write deployment variables and release checklist | `README.md` | ✅ "Deployment & release checklist" section |

## C. Testing strategy & Go/No-Go (p.15)
| ID | Requirement | Status |
| --- | --- | --- |
| TST-01 | TypeScript check, lint, production build pass | ✅ |
| TST-02 | Component-level checks: forms, validation, dialogs, tables, status controls | ✅ (zod schemas + `/dev/ui` page) |
| TST-03 | API integration: request/response, cookies, errors, cache invalidation | ✅ |
| TST-04 | Workflow tests: Stock In/Out, delivery, verification, reservation, adjustment | ✅ against the current API |
| TST-05 | Authorization per role; responsive desktop/tablet/mobile | ✅ |
| TST-06 | Go/No-Go list | ✅ except the backend-dependent items marked ⏸ |

## D. Deliverables & folder responsibilities (p.15–16)
| ID | Requirement | Status |
| --- | --- | --- |
| DLV-01 | Per-module: file checklist, API mapping, validation/permissions, test checklist, known limitations | ✅ this file + README |
| FS-01 | Folder responsibilities; no duplicate `useAuth`/API clients; feature hooks in `features/module/hooks`, shared hooks in `src/hooks` | ✅ |

## E. Final audit (Phase 5)

| Metric | Count |
| --- | --- |
| Total requirements tracked | 108 |
| Fully implemented & verified (runtime: curl/`next start`/API calls) | 89 |
| Implemented & verified by code inspection | 1 (ST21-02 PDF layout) |
| Conditional, not provided by backend (no action) | 1 (ST13-02) |
| Paused — waiting for the real backend / Prisma schema (user decision) | 17: GEN-01 (backend part), GEN-07, GEN-08, GEN-09 (statuses), ST13-01, ST13-03, ST14-02, ST14-03, ST14-04, ST14-06, ST15-02, ST16-02, ST16-03, ST17-02, ST17-03 (actions), ST18-02, ST18-03 |
| Requiring further clarification | 0 |
| Missing files | 0 (every file named in the PDF exists) |

**Known limitations**
- The backend the PDF describes (API routes + Prisma schema + PostgreSQL) is not in the repository. Until it is supplied, the in-memory mock API is the only backend; its enum values and state machines differ from the PDF for Stock In types/status, Stock Out types and party fields, delivery statuses, and the verification / reservation / adjustment lifecycles. Those 17 requirements are intentionally **not** implemented against guessed values (PDF p.2: "Ha qiyaasin fields ama endpoints").
- Interim mock adjustments made this round (documented, frontend-driven): products can be created with the five PDF fields (internal SKU/price columns get defaults), product name validated, categories receive an `id` on create (bug fix), price-derived totals tolerate missing values.
- Report column sets are backend-defined; the mock's reports may still include price-derived columns until the real backend replaces it.

**Next step to close the paused items:** add the real `src/app/api/v1` route handlers and `prisma/schema.prisma` to the repository; the enum/state-machine alignment (constants, types, forms, tables, actions) then follows the schema verbatim.
