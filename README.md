# Salford Logistic — Logistics Management Dashboard

A single-page logistics back-office for booking shipments and managing the fleet behind them: clients, vehicles, drivers, shipment types and trips, with a live pricing engine and an analytics dashboard.

**Live demo → [salford-logistic.web.app](https://salford-logistic.web.app)**

| Role       | Email                       | Password      |
| ---------- | --------------------------- | ------------- |
| Admin      | `admin@logistics.test`      | `password123` |
| Dispatcher | `dispatcher@logistics.test` | `password123` |

The app ships with a complete mock REST API (Mock Service Worker) seeded with realistic data, so it runs end-to-end with no backend.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Architecture](#architecture)
  - [Atomic Design](#atomic-design)
- [Data layer](#data-layer)
- [Mock API](#mock-api)
- [Domain rules](#domain-rules)
- [Testing](#testing)
- [Deployment](#deployment)
- [Design decisions](#design-decisions)

---

## Features

**Dashboard** — Headline totals, six-month revenue trend (bar chart), trip status mix (donut), fleet utilisation, driver availability and the five most recently scheduled trips.

**Trips** — Full lifecycle across dedicated routes: a list with search, status/client/date-range filters and pagination; a detail view showing route, load, assignment and the stored price breakdown; and a create/edit form with a **live price preview** that re-quotes from the API as you type.

**Clients, Vehicles, Drivers, Shipment types** — Paginated tables with debounced search and per-entity filters, plus inline create/edit dialogs and guarded deletes.

**Cross-cutting**

- Email/password auth with a protected route tree, persisted session and automatic sign-out on a `401`/`403`.
- Server-driven validation: field-level errors from the API are mapped straight back onto the form inputs.
- Every async surface has explicit loading (skeletons), empty and error (with retry) states.
- Light/dark theme built on a palette sampled from the brand logo, persisted across reloads.
- Responsive from mobile to desktop — the sidebar collapses to icons and tables drop low-priority columns per breakpoint.

## Tech stack

| Concern   | Choice                                         |
| --------- | ---------------------------------------------- |
| Framework | React 19 + TypeScript (strict)                 |
| Build     | Vite 8                                         |
| UI        | MUI v9, `@mui/x-charts`, `@mui/x-date-pickers` |
| Routing   | React Router 7                                 |
| Forms     | Formik + Yup                                   |
| HTTP      | Axios                                          |
| Mock API  | MSW 2 + Faker                                  |
| Testing   | Vitest + Testing Library + jsdom               |
| Tooling   | oxlint, Prettier                               |

## Getting started

**Requirements:** Node 20.19+ (or 22.12+) and npm.

```bash
git clone <repository-url>
cd logistics
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`) and sign in with the demo credentials above.

The mock API registers a service worker from `public/mockServiceWorker.js` on boot. It is committed to the repository, so there is no extra setup step — if it ever goes missing, regenerate it with `npx msw init public/ --save`.

## Scripts

| Command                 | What it does                      |
| ----------------------- | --------------------------------- |
| `npm run dev`           | Dev server with HMR               |
| `npm run build`         | Type-check, then build to `dist/` |
| `npm run preview`       | Serve the production build        |
| `npm test`              | Run the test suite once           |
| `npm run test:watch`    | Watch mode                        |
| `npm run test:coverage` | Coverage report (v8)              |
| `npm run typecheck`     | `tsc --noEmit`                    |
| `npm run lint`          | oxlint                            |
| `npm run lint:fix`      | oxlint with autofix               |
| `npm run format`        | Prettier write                    |
| `npm run format:check`  | Prettier check (CI-friendly)      |

## Environment variables

Everything has a working default; copy `.env.example` to `.env` only if you need to change them.

| Variable               | Default | Purpose                                                          |
| ---------------------- | ------- | ---------------------------------------------------------------- |
| `VITE_API_BASE_PATH`   | `/api`  | Path prefix the app builds its request URLs from                 |
| `VITE_API_DOMAIN`      | `''`    | Origin prepended to that path off localhost — set for a real API |
| `VITE_ENABLE_MOCKS`    | `true`  | Set to `false` to bypass MSW and hit a real backend              |
| `VITE_API_BASE_URL`    | `/api`  | Base path the mock handlers listen on — keep it in sync          |
| `VITE_MOCK_LATENCY_MS` | `350`   | Artificial delay per mocked request; `0` disables it             |

## Architecture

Atomic Design for the UI, with a strict **page / template** split for state.

```
src/
├── components/
│   ├── atoms/        # Single-purpose primitives: StatusChip, FormTextField, EmptyState…
│   ├── molecules/    # Small compositions: TableToolbar, Pagination, ConfirmDialog…
│   └── organisms/    # Self-contained blocks: DataTable, RevenueChart, form dialogs…
├── templates/        # Pure layout per screen — props in, markup out. No data fetching.
├── pages/            # Route entries: fetching, state, mutations. Almost no markup.
├── Layout/           # App shell (sidebar + top bar + outlet)
├── routes/           # Route table and the auth guards
├── hooks/            # Data-access layer: useFetch, useSave, useDelete, URL registry
├── context/          # Auth context, provider and session storage
├── mocks/            # MSW handlers, seeded database and the pricing engine
├── types/            # Domain models and shared contracts
└── utils/            # Formatting, env, constants
```

### Atomic Design

The UI is organised into five levels, borrowed from Brad Frost's Atomic Design. Each level is allowed to use the levels below it and never the ones above, so dependencies only ever point one way and no component can reach back up into the screen that renders it.

| Level         | Owns                                          | Knows about the domain? | Fetches data? | Examples in this repo                                      |
| ------------- | --------------------------------------------- | ----------------------- | ------------- | ---------------------------------------------------------- |
| **Atoms**     | One element, one job                          | No                      | No            | `StatusChip`, `SearchField`, `FormTextField`, `EmptyState` |
| **Molecules** | A few atoms wired into one small unit         | No                      | No            | `TableToolbar`, `StatCard`, `Pagination`, `ConfirmDialog`  |
| **Organisms** | A complete, self-contained region of a screen | Sometimes               | No            | `DataTable`, `ClientFormDialog`, `RevenueChart`            |
| **Templates** | The layout of one screen                      | Yes                     | No            | `ClientsTemplate`, `DashboardTemplate`                     |
| **Pages**     | Real data and state for one route             | Yes                     | **Yes**       | `ClientsPage`, `DashboardPage`                             |

**Atoms** are the vocabulary of the interface. They take primitive props, hold at most trivial local state, and import nothing from `components/`. `StatusChip` is the clearest case: give it a status string and it renders a themed chip, with no idea whether that status came from a driver, a vehicle or a trip. That ignorance is what makes it reusable across all three.

**Molecules** combine a handful of atoms into a unit that is still generic. `StatCard` is an `IconTile` plus a label and a value; `TableToolbar` is a `SearchField` plus an add button plus a slot for filters. The toolbar does not know what is being filtered — the template passes the `FilterSelect` atoms in as a `filters` prop, which keeps one toolbar serving five different screens.

**Organisms** are the first level allowed to be substantial. `DataTable` handles column definitions, responsive column hiding, and the precedence between loading, empty and error states, delegating to the `EmptyState` and `ErrorState` atoms for the last two. `ClientFormDialog` composes `FormTextField` and `FormSelect` atoms inside the shared `FormDialog` organism, which itself owns the Formik wiring and renders `ServerErrors`. Organisms may name domain types, but they still receive everything through props.

**Templates** arrange organisms into a screen and contain no data access at all. `ClientsTemplate` declares the table's columns, the toolbar's filters, the empty-state copy and the delete confirmation text — then hands the pieces their props. Because it is pure, you can render it with hand-written props and see every state of the Clients screen without a server.

**Pages** are the only components that touch the network. `ClientsPage` runs the queries, owns filter and dialog state, fires mutations, and passes one typed object down. It is almost entirely hooks and state — the markup lives one level below.

Tracing the Clients screen down the ladder:

```
ClientsPage          fetches, holds filter + dialog state, builds a CrudController
└── ClientsTemplate  lays out the screen, defines columns and copy
    ├── SectionCard          (molecule)
    │   ├── TableToolbar     (molecule) ── SearchField, FilterSelect   (atoms)
    │   ├── DataTable        (organism) ── StatusChip, RowActions,
    │   │                                  EmptyState, ErrorState      (atoms)
    │   └── Pagination       (molecule)
    ├── ClientFormDialog     (organism) ── FormDialog (organism)
    │                                      └── FormTextField, FormSelect,
    │                                          ServerErrors             (atoms)
    └── ConfirmDialog        (molecule)
```

The practical payoff is that a change lands in exactly one place. Restyling every status badge in the app is one edit to `StatusChip`; changing how all five list screens report a failed request is one edit to `DataTable`. And because only pages perform I/O, everything below them can be tested by passing props — which is exactly how the `DataTable` suite covers its loading, empty and error branches.

**The page/template split.** A page owns everything stateful — queries, filters, dialog state, mutations — and hands the result to its template as a single typed object. Templates receive props and render; they stay pure and are testable in isolation. `ClientsPage` → `ClientsTemplate` is the canonical example.

**The CRUD controller contract.** Four of the five entities need the same behaviour: a filtered, paginated table with an inline create/edit dialog and a confirmed delete. Rather than repeat that shape, `types/crud.ts` defines it once:

- `CrudListController<T>` — rows, pagination meta, loading/error, filter setters, delete flow.
- `CrudController<T, TPayload>` — the above plus create/edit dialog state and server field errors.

Each page builds one object satisfying the interface; each template consumes it. Trips implement only `CrudListController`, because their form lives on its own route rather than in a dialog.

**Data flow**

```
Page ──▶ useFetch(url, query) ──▶ axios ──▶ MSW handler ──▶ seeded DB
  │                                                            │
  │◀─────────────── { data, meta } ◀───────────────────────────┘
  ▼
CrudController ──▶ Template ──▶ Organisms / Molecules / Atoms
```

## Data layer

Four small hooks sit between components and Axios, each returning a consistent shape and handling errors uniformly.

| Hook           | Role                                                                         |
| -------------- | ---------------------------------------------------------------------------- |
| `useFetchWhen` | Conditional GET with abort-on-change and a `refetch()` handle                |
| `useFetch`     | `useFetchWhen` with the condition always true                                |
| `useSave`      | POST/PUT driven by a `goSave` flag, with success toast and optional redirect |
| `useDelete`    | DELETE with the same trigger pattern                                         |

Shared behaviour across all four:

- **Reducer-based state** (`data` / `loading` / `error`) — no half-updated renders.
- **Request cancellation** — in-flight GETs abort when the URL or filters change, so fast typing in a search box cannot deliver a stale response.
- **Central error handling** — `hooks/apiError.ts` normalises the API's error envelopes into a message, a validation list and a field map. `401`/`403` triggers a session-expiry sign-out; everything else surfaces as a toast, and `422` field errors are routed back to the form.
- **Latest-value refs** — callbacks and payloads are read through refs inside effects, so passing an inline arrow function never re-fires a request.

All endpoints live in one registry (`hooks/URL.ts`), so the API surface is visible in a single file.

## Mock API

MSW intercepts requests at the network layer, so the app talks to it through Axios exactly as it would to a real server — swapping in a real backend means changing `VITE_ENABLE_MOCKS`, nothing else.

**Seed data** (Faker with a fixed seed, so every run is identical): 34 clients · 26 vehicles · 22 drivers · 8 shipment types · 96 trips.

Mutations persist to `localStorage` under a versioned key, so edits survive a refresh; bumping the schema version re-seeds automatically. Clearing site data resets everything.

### Endpoints

| Method           | Endpoint                   | Filters / notes                                        |
| ---------------- | -------------------------- | ------------------------------------------------------ |
| `POST`           | `/api/auth/login`          | Returns a bearer token and the user                    |
| `POST`           | `/api/auth/logout`         | —                                                      |
| `GET`            | `/api/dashboard/summary`   | Totals, revenue series, status mix                     |
| `GET`            | `/api/options`             | Lookup lists for form selects                          |
| `GET POST`       | `/api/clients`             | `status`, `city`                                       |
| `GET PUT DELETE` | `/api/clients/:id`         |                                                        |
| `GET POST`       | `/api/vehicles`            | `status`, `type`                                       |
| `GET PUT DELETE` | `/api/vehicles/:id`        |                                                        |
| `GET POST`       | `/api/drivers`             | `status`                                               |
| `GET PUT DELETE` | `/api/drivers/:id`         |                                                        |
| `GET POST`       | `/api/shipment-types`      | `active`                                               |
| `GET PUT DELETE` | `/api/shipment-types/:id`  |                                                        |
| `GET POST`       | `/api/trips`               | `status`, `clientId`, `priority`, `dateFrom`, `dateTo` |
| `GET PUT DELETE` | `/api/trips/:id`           | Returns related records expanded                       |
| `POST`           | `/api/trips/price-preview` | Quote without persisting                               |

Every list endpoint also accepts `page`, `pageSize`, `search`, `sortBy` and `sortDir`.

### Response envelopes

```jsonc
// Success
{ "data": [], "meta": { "page": 1, "pageSize": 10, "total": 34, "totalPages": 4 } }

// Success with a toast message
{ "data": {}, "message": { "message": "Client created successfully." } }

// 422 — surfaced inline on the offending inputs
{
  "error":  { "message": "Please correct the highlighted fields." },
  "errors": [{ "field": "email", "message": "Enter a valid email address." }],
  "fields": { "email": "Enter a valid email address." }
}
```

Also emitted: `401` for a missing or invalid token, `404` for unknown records, `409` when a delete is blocked by a relationship.

### Auth

Login issues a base64 token carrying the user id, stored in `localStorage` alongside the user and applied as an `Authorization: Bearer` default on Axios. Every non-auth handler rejects requests without a valid token, so the guards are exercised for real rather than faked in the client.

The mock deliberately returns an identical message for an unknown email and a wrong password, so responses cannot be used to enumerate accounts.

## Domain rules

### Pricing

Prices are computed by the API, never the client. The form's live preview calls the same function the create endpoint uses, and any `price` in a submitted payload is discarded and recalculated — a tampered client cannot set its own total.

```
baseTotal     = basePrice + (pricePerKm × distanceKm) + (pricePerKg × weightKg)
priority      = express ? baseTotal × 20% : 0
refrigeration = shipmentType.requiresRefrigeration ? baseTotal × 15% : 0
subtotal      = baseTotal + priority + refrigeration
tax           = subtotal × 14%
total         = subtotal + tax
```

Every figure is rounded to two decimals and returned as a breakdown so the UI can itemise it. The preview is debounced by 500 ms and only fires once a shipment type, a positive distance and a positive weight are present.

### Validation

Yup schemas validate on the client for immediate feedback; the API re-validates independently and returns field-keyed errors that are merged back into the form. The cross-field rules are enforced in both places:

- Load weight may not exceed the assigned vehicle's capacity.
- A shipment type requiring refrigeration may only be assigned a refrigerated vehicle.
- Destination must differ from origin.
- Distance and weight must be positive; the schedule date must be valid.
- Emails, plate numbers, licence numbers and shipment-type names are unique.
- A driver's licence expiry must be in the future.

### Referential integrity

Deletes are blocked with a `409` and an explanatory message rather than orphaning records:

| Entity        | Blocked when                                 |
| ------------- | -------------------------------------------- |
| Client        | Any trip is booked for them                  |
| Vehicle       | Assigned to a `pending` or `in_transit` trip |
| Driver        | Assigned to a `pending` or `in_transit` trip |
| Shipment type | Referenced by any existing trip              |

Lookup endpoints are filtered to valid choices too — inactive clients, off-duty drivers, vehicles in maintenance and inactive shipment types never appear in the trip form's selects.

## Testing

```bash
npm test              # 13 tests across 2 files
npm run test:coverage
```

Coverage targets the two places where a regression would be expensive and a test is cheap:

- **`pricing.test.ts`** — the money path. Base arithmetic, each surcharge in isolation, both surcharges stacked, tax and rounding.
- **`DataTable.test.tsx`** — the component every list screen renders through. Row rendering, custom cells, row clicks, and the precedence between the loading, empty and error states.

Setup lives in `src/test/setup.ts` (jsdom, jest-dom matchers, auto-cleanup between tests).

## Deployment

The build is a static bundle behind a SPA rewrite; `firebase.json` is committed and configured.

```bash
npm run build
firebase deploy
```

Vendor code is split into `react` and `mui` chunks so app changes do not invalidate the framework cache.

## Design decisions

**Why MSW rather than a JSON server or hard-coded fixtures?** It intercepts at the network layer, so the application code contains no mocking branches and no fake latency helpers — the same Axios calls, error paths and abort logic run against the mock and against a real API. It also lets the mock enforce real server behaviour (auth, `422` validation, `409` delete guards, pagination), which is what makes the error and loading states in the UI worth building.

**Why hand-rolled fetch hooks instead of a data library?** The brief is a CRUD dashboard, and these four hooks cover it in roughly 300 lines with cancellation, normalised errors and a shared state shape. A caching library would have added more surface area than the app needs; the hooks are structured so one could be swapped in behind the same call sites.

**Why the page/template split?** It keeps every screen's state in exactly one file and its markup in exactly one other. Templates stay pure and testable, and the repetitive parts of CRUD collapse into a shared, typed contract rather than being copy-pasted five times.

**Pricing lives server-side.** The client renders a quote; it never owns one. That keeps the money path in a single tested function and makes the totals stored on a trip trustworthy.

**Known trade-offs.** There is no request-level cache, so navigating back to a list refetches it. The MSW bundle is large but development-facing, and would be dropped along with `VITE_ENABLE_MOCKS` against a real backend. Test coverage is deliberately depth-first on pricing and the shared table rather than breadth-first across every screen.
