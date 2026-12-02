# StockFlow — `frontend-store`

Inventory & store-operations dashboard for **StockFlow**, built with Next.js (App Router) and TypeScript.
It covers the full day-to-day flow of a wholesale/retail store: catalogue, stock movements, deliveries,
verification, reservations, adjustments, damaged goods, reporting and administration — behind a
role/permission system.

> The UI talks to the backend exclusively through relative `/api/v1/*` calls. A fully functional
> in-memory mock API ships with the repo so the app runs out of the box; point `BACKEND_ORIGIN` at a
> real backend (or drop real route handlers into `src/app/api/v1`) when you have one.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Architecture & conventions](#architecture--conventions)
- [Mock API](#mock-api)
- [Quality gates](#quality-gates)

---

## Features

| Area | Pages | Highlights |
| --- | --- | --- |
| **Dashboard** | `/dashboard` | KPI cards, stock-value & movement charts, low-stock alerts, recent activity |
| **Catalog** | `/products`, `/categories`, `/customers` | CRUD with search/filter/sort/pagination, product stock summary & movement history, customer purchase history & balance |
| **Inventory** | `/inventory`, `/inventory/[productId]`, `/inventory/history`, `/inventory/low-stock`, `/inventory/out-of-stock` | Live stock levels per location, movement timeline, reorder alerts |
| **Stock In / Stock Out** | `/stock-in`, `/stock-out` (+ `new`, `[id]`, `[id]/edit`) | Purchase / customer-return / transfer-in and cash-sale / credit-sale / delivery / sample / transfer-out flows; pending vs. completed records; stock impact preview |
| **Deliveries** | `/deliveries`, `/deliveries/[id]`, `/deliveries/delivery-staff` | Status pipeline (pending → assigned → in transit → delivered / failed), rider assignment & staff management |
| **Verification** | `/verification`, `/verification/new`, `/verification/[id]` | Multi-item verification records, approve / reject |
| **Reservations** | `/reservations`, `/reservations/new`, `/reservations/[id]` | Reserve stock for a customer, approve / reject / fulfil / cancel, expiry tracking |
| **Adjustments** | `/adjustments`, `/adjustments/new`, `/adjustments/[id]` | Increase/decrease stock with a reason, approval workflow |
| **Damaged Products** | `/damaged-products`, `/damaged-products/new`, `/damaged-products/[id]` | Record losses by cause & location, approve / reject, disposal |
| **Control** | `/reports` + 7 reports, `/activity-logs` | Inventory, stock-in/out, deliveries, verification, adjustments, damaged-goods reports with date/status filters and **PDF / CSV export**; filterable audit trail |
| **Administration** | `/users`, `/roles`, `/permissions`, `/settings` (+ profile, notifications) | User management, roles with permission matrix, permission catalogue grouped by module, store/profile/notification settings, password change |
| **Notifications** | `/notifications` | Low-stock, out-of-stock, delivery, verification, reservation and system alerts; unread badge; mark-as-read |
| **Shell** | — | Collapsible dark sidebar, mobile drawer, topbar with global search, command palette (`Ctrl/⌘ K`), breadcrumbs, dark/light theme, loading/error/not-found boundaries, print styles |

Every mutating action is permission-checked both in the UI (`PermissionGuard`, hidden nav items) and
in the API.

## Tech stack

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript 5.9** (strict)
- **Tailwind CSS 4** with design tokens (oklch) · **Radix UI** primitives · **lucide-react** icons
- **TanStack Query 5** for server state · **react-hook-form 7** + **zod 4** for forms
- **Recharts 3** (dashboard charts) · **jsPDF** + **jspdf-autotable** (PDF/CSV export) · **cmdk** (command palette)
- **sonner** toasts · **next-themes** (dark mode) · **date-fns** / **react-day-picker**
- **ESLint 9** (`eslint-config-next` incl. the React-hooks rules) · **Prisma 7** CLI (reserved for the backend, see below)

## Getting started

Prerequisites: **Node.js ≥ 20.9** (developed on Node 22) and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Sign in with the admin demo account (below) — the login page has a **"Use demo"** button.

### Demo accounts

The mock API is seeded with a realistic dataset and these users:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@stockflow.io` | `admin123` |
| Manager | `manager@stockflow.io` | `password123` |
| Inventory Clerk | `hassan@stockflow.io` / `maryam@stockflow.io` | `password123` |
| Delivery Staff | `rider1@stockflow.io` / `rider2@stockflow.io` | `password123` |
| Accountant | `accounts@stockflow.io` | `password123` |

Each role sees a different slice of the sidebar — sign in as a clerk or rider to see permission-gating in action.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) on `http://localhost:3000` |
| `npm run build` | Production build (type-checks, lints and pre-renders every static page) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint over the whole repo — must report **0 errors, 0 warnings** |
| `npm run typecheck` | `tsc --noEmit` — must report **0 errors** |

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | – | `StockFlow` | Brand name used in titles, sidebar, login, manifest |
| `NEXT_PUBLIC_API_BASE_URL` | – | `/api/v1` | Base path for every API call (keep it relative so the app works behind any host) |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | – | `USD` | Currency used by the formatters |
| `BACKEND_ORIGIN` | – | *(empty)* | When set, `next.config.ts` rewrites `/api/v1/*` to `${BACKEND_ORIGIN}/api/v1/*` instead of using the bundled mock handlers |
| `DATABASE_URL` | – | *(unset)* | Only read by `prisma.config.ts` for the reserved Prisma-backed backend — the frontend itself never touches a database |

`.env` holds the safe defaults and is committed; `.env.local` is git-ignored and is where you put
machine-specific values (`BACKEND_ORIGIN`, `DATABASE_URL`, …). Next.js loads both.

## Project structure

```
frontend-store/
├── public/
│   ├── favicon.ico                 # 16/32/48 px multi-size icon (PNG frames)
│   ├── icons/                      # PWA icons: 192/512 px, maskable variants, apple-touch-icon
│   └── images/                     # brand SVGs (logo, logo icon)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # root layout, metadata (icons, manifest), providers
│   │   ├── manifest.ts             # web app manifest → installable PWA
│   │   ├── globals.css             # Tailwind 4 theme tokens, utilities, print rules
│   │   ├── proxy.ts                # route protection (Next 16 "proxy", formerly middleware.ts)
│   │   ├── (auth)/                 # login (routed to `/login`)
│   │   ├── (dashboard)/            # app shell + one folder per module (see Features)
│   │   │   ├── layout.tsx · loading.tsx · error.tsx · not-found.tsx
│   │   │   ├── dev/ui/              # UI demo page (form/dialog/table/toast) — 404 outside `next dev`
│   │   │   └── <module>/page.tsx … # thin pages that delegate to feature components
│   │   └── api/v1/
│   │       ├── [...path]/route.ts  # single catch-all handler
│   │       ├── _mock/              # in-memory seeded DB + router (private, never a route)
│   │       └── README.md           # how to swap the mock for a real backend
│   ├── components/
│   │   ├── ui/                     # 27 design-system primitives (button, card, table, dialog, …)
│   │   ├── shared/                 # DataTable, FilterBar, SearchInput, form fields, PdfPreview, …
│   │   └── layout/                 # DashboardShell, sidebar, topbar, command menu, breadcrumbs
│   ├── features/<module>/          # one folder per domain module (20 in total)
│   │   ├── components/             #   views, tables, forms, details
│   │   ├── hooks/                  #   TanStack Query hooks + query keys
│   │   ├── schemas/                #   zod schemas (modules with forms)
│   │   ├── types/                  #   domain types
│   │   └── index.ts                #   public barrel
│   ├── hooks/                      # generic hooks (useApi*, useListParams, useDebounce, …)
│   ├── lib/                        # api-client, endpoints, permissions, navigation, formatters, pdf-utils, constants
│   ├── providers/                  # app (query/auth/theme/toast) providers
│   ├── services/                   # one service per module — the only place that knows endpoint paths
│   └── types/                      # shared API/pagination/common/navigation types
├── prisma.config.ts                # Prisma 7 CLI config, reserved for the backend
├── next.config.ts                  # rewrites to BACKEND_ORIGIN when configured
├── eslint.config.mjs · tsconfig.json · postcss.config.mjs · components.json
└── .env                            # safe defaults (committed)
```

### Feature modules

`activity-logs`, `adjustments`, `auth`, `categories`, `customers`, `damaged-products`, `dashboard`,
`deliveries`, `inventory`, `notifications`, `permissions`, `products`, `reports`, `reservations`,
`roles`, `settings`, `stock-in`, `stock-out`, `users`, `verification`.

## Architecture & conventions

**Layering** — `page.tsx` (server component: `metadata`, `await params`, Suspense where needed) →
feature `*-view.tsx` (client) → `*-table` / `*-form` / `*-details-view` → shared components.
Pages never call services directly; feature hooks do.

**Server state** — `useApiQuery` / `usePaginatedList` / `useApiMutation` (wrappers over TanStack Query).
Mutations declare the query keys they invalidate and show a success toast. List pages keep filters
in the URL with `useListParams` and read `searchParams` on the server to stay prerenderable.

**Forms** — `react-hook-form` + `zodResolver(featureSchema)`; shared `FormSection`, `FormRow`,
`TextField`, `NumberField`, `SelectField`, `ComboboxField`, `SwitchField`, `FormActions`.

**API contract** — all responses use one envelope:

```jsonc
// single item / mutation
{ "success": true,  "data": { … }, "message": "Created successfully" }
// list
{ "success": true,  "data": [ … ], "meta": { "page": 1, "limit": 10, "total": 137, "totalPages": 14, "hasNextPage": true, "hasPrevPage": false } }
// error
{ "success": false, "message": "Validation failed", "code": "VALIDATION_ERROR", "details": { "field": ["…"] } }
```

List endpoints accept `page`, `limit`, `search`, `sortBy`, `sortOrder`, `from`, `to` plus field filters
(e.g. `?status=pending&type=delivery`). `src/lib/api-endpoints.ts` is the single source of truth for paths.

**Auth** — `POST /auth/login` returns `{ token, expiresAt, user }`. The token is stored in a
`SameSite=Lax` cookie (`stockflow_token`) plus `localStorage`, sent as `Authorization: Bearer …`,
and mirrored so the server-side `proxy.ts` can redirect unauthenticated visitors to `/login?redirect=…`
without a network call. A `401` anywhere dispatches an event that signs the user out. Swap in
httpOnly cookies issued by your real backend when available (`src/lib/auth.ts`).

**Permissions** — strings of the form `<module>:<action>` (`products:read`, `reservations:approve`, …),
defined once in `src/lib/permissions.ts` together with the role presets. The sidebar, `PermissionGuard`
and action buttons all consult the signed-in user's permission list; the API enforces the same.

**Next.js 16 note** — request-time route protection lives in `src/proxy.ts` (exporting `proxy`).
This is the renamed successor of `middleware.ts`; do not add a `middleware.ts` alongside it.

**Real backend** — set `BACKEND_ORIGIN=http://localhost:4000` in `.env.local` and all `/api/v1/*`
traffic is proxied there; nothing else changes. Keep the envelope above (or adapt `src/lib/api-client.ts`).

**Prisma** — `prisma.config.ts` is reserved for a Prisma-backed API (`prisma/schema.prisma`,
`prisma/migrations`, `prisma/seed.ts`). Prisma 7 no longer loads `.env` files itself, so the config
loads `.env.local` / `.env` with Node's built-in `process.loadEnvFile`. The frontend never imports it.

## Mock API

`src/app/api/v1/[...path]/route.ts` forwards every request to `_mock/router.ts`, which matches
**specific** routes first (auth, dashboard summary, inventory history, delivery status changes,
verification / reservation / adjustment / damaged-product workflows, notification read-state, role
permissions, user status, settings, reports) and falls back to a generic, configured CRUD for the rest.
Data lives in memory and is re-seeded on server restart — perfect for demos, intentionally not persistent.
See [`src/app/api/v1/README.md`](src/app/api/v1/README.md).

## Quality gates

Before shipping, all three must be clean:

```bash
npm run lint       # 0 errors, 0 warnings
npm run typecheck  # 0 errors
npm run build      # 60+ routes, most of them statically prerendered
```

## Deployment & release checklist

### Deployment variables

| Variable | Production value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | `StockFlow` (or your brand) | Baked into the client bundle at build time — set **before** `npm run build`. |
| `NEXT_PUBLIC_API_BASE_URL` | `/api/v1` | Keep it relative so the same build works behind any host/proxy. |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | e.g. `USD` | Build-time. |
| `BACKEND_ORIGIN` | `https://api.example.com` | **Runtime** (`next start`). Rewrites `/api/v1/*` to the real backend; leave empty only if real route handlers are deployed inside `src/app/api/v1`. |
| `DATABASE_URL` | *(unset for the frontend)* | Only used by `prisma.config.ts` on machines running the Prisma CLI. |

Build-time (`NEXT_PUBLIC_*`) variables are read by `npm run build`; server-only variables (`BACKEND_ORIGIN`) are read at
request time. `/dev/ui` answers **404** in production (`NODE_ENV=production`) — never ship it enabled.

### Release checklist

Run every item before tagging a release; nothing ships with an unchecked mandatory item.

**Build & static checks**
- [ ] `npm run lint` → 0 errors, 0 warnings
- [ ] `npm run typecheck` → 0 errors
- [ ] `npm run build` → succeeds, every expected route listed, no new warnings

**Security & configuration**
- [ ] No secrets in the repo or in `NEXT_PUBLIC_*` variables; `.env.local` is git-ignored
- [ ] `BACKEND_ORIGIN` (or real API handlers) configured for the target environment; `/api/v1/*` reaches the backend over HTTPS
- [ ] Login issues the token the proxy expects; cookie/token flags reviewed for production (`Secure`, `SameSite`, expiry) — move to httpOnly cookies once the backend supports them
- [ ] Unauthenticated access to any dashboard URL redirects to `/login?redirect=…`; session expiry returns to login

**Critical workflows (end-to-end against the real backend)**
- [ ] Login / logout / session restore / direct-URL access
- [ ] Categories & products CRUD with the reduced field set (name, category, unit, minimum stock, status)
- [ ] Stock In (all backend types) and Stock Out (all backend types) change stock as the backend reports it
- [ ] Delivery created by the backend when Delivery Staff is selected; status updates follow the backend flow
- [ ] Verification, reservations, adjustments, damaged products: create → review → approve/cancel per backend state machine
- [ ] Stock balances shown in inventory match the backend/database (never computed in the browser)

**Access control**
- [ ] Role/permission matrix reviewed; every navigation item and action button respects permissions
- [ ] Backend rejects unauthorized actions (UI hiding is not security)

**UI quality**
- [ ] Loading, empty, success and error states present on every list/form
- [ ] Double submission and duplicate actions prevented
- [ ] Reports: filters applied, exported rows match the screen, PDF has title, generated date, filters, page numbers and footer
- [ ] Responsive pass on desktop, tablet and mobile; keyboard focus visible; console clean
- [ ] No Finance/Sales/Supplier/Purchase/Brand/multi-store functionality has been introduced
