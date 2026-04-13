# CLAUDE.md — mdm_downstream (Module 3: System of Downstream)

This file gives Claude context for working in this repository. Read it before writing any code.

## What This Module Does

`mdm_downstream` is the **System of Downstream** — a read-only full-stack application that surfaces golden records produced by `mdm_gold` (Module 2). It serves two audiences:

1. **Operators / analysts** — UI for browsing golden records, comparing versions, and reviewing field-level audit trails
2. **External systems** — headless REST API for consuming golden record data programmatically

**This module never writes data.** No POST/PUT/PATCH/DELETE endpoints exist. The Prisma client connects via a read-only PostgreSQL role.

## Running Locally

```bash
# Backend — runs on :3002
cd backend && npm install && cp .env.example .env
# Edit .env: set DATABASE_URL to mdm_gold DB using the mdm_downstream_ro role
npm run prisma:generate
npm run dev

# Frontend — runs on :5174 (proxies /api → :3002)
cd frontend && npm install && npm run dev
```

## Tech Stack

| Layer | Tech |
|---|---|
| Backend runtime | Node.js 20+ / Express 4 / TypeScript 5 |
| ORM | Prisma 5 (read-only, no migrations) |
| Database | PostgreSQL — mdm_gold DB (read-only role) |
| Validation | Zod (query params only) |
| Frontend | React 18 + Vite 5 + TypeScript |
| UI | Shadcn/UI + Tailwind CSS |
| Data fetching | TanStack Query v5 |
| Routing | React Router DOM v6 |

## Repository Structure

```
mdm_downstream/
├── backend/
│   ├── prisma/schema.prisma         ← Maps mdm_gold tables. DO NOT run prisma migrate.
│   └── src/
│       ├── app.ts                   ← Express setup, GET-only routes
│       ├── index.ts                 ← Entry point
│       ├── config/index.ts          ← Env config
│       ├── middleware/
│       │   └── error.middleware.ts
│       ├── shared/
│       │   ├── types/api.types.ts
│       │   └── utils/pagination.ts
│       └── modules/
│           ├── golden-records/      ← List, stats, getById, getBySourceId
│           ├── golden-record-versions/ ← listForRecord, getVersion, getDiff
│           ├── golden-record-audits/   ← listForRecord (filterable), listForVersion
│           └── processing-runs/     ← List, getById, getLatest, getAffectedRecords
└── frontend/
    └── src/
        ├── lib/
        │   ├── api-client.ts        ← Axios instance + PagedResult/SingleResult types
        │   └── utils.ts             ← cn(), formatDate(), formatDateShort()
        ├── types/index.ts           ← All TypeScript interfaces (GoldenRecord, GoldenPayload, etc.)
        ├── hooks/useDebounce.ts
        ├── api/                     ← One file per domain (all return typed promises)
        ├── components/
        │   ├── ui/                  ← Shadcn/UI primitives
        │   ├── shared/
        │   │   ├── DiffViewer.tsx   ← Version comparison component (key feature)
        │   │   ├── ChangeTypeBadge.tsx
        │   │   ├── StatusBadge.tsx
        │   │   ├── Pagination.tsx
        │   │   ├── SearchBar.tsx
        │   │   └── PageHeader.tsx
        │   └── layout/              ← AppLayout, Sidebar
        └── pages/
            ├── golden-records/
            │   ├── GoldenRecordsListPage.tsx    ← Stats cards + search + table
            │   ├── GoldenRecordDetailPage.tsx   ← 7-tab detail view
            │   └── GoldenRecordAuditPage.tsx    ← Full audit trail with filters
            └── processing-runs/
                ├── ProcessingRunsListPage.tsx
                └── ProcessingRunDetailPage.tsx
```

## Backend Domain Modules

Same 4-layer pattern as mdm_soe: `repository → service → controller → router`.

All routes are `GET` only. The `app.ts` CORS config restricts HTTP methods to `['GET', 'OPTIONS']`.

| Module | Key endpoints |
|---|---|
| `golden-records` | `GET /` (list+search), `GET /stats`, `GET /by-source/:id`, `GET /:id` |
| `golden-record-versions` | `GET /:id/versions`, `GET /:id/versions/:v`, `GET /:id/versions/diff?from=&to=` |
| `golden-record-audits` | `GET /:id/audit`, `GET /:id/audit/versions/:v` |
| `processing-runs` | `GET /` (list), `GET /latest`, `GET /:id`, `GET /:id/affected-records` |

**Route registration in app.ts:** All three sub-routers for golden records are mounted at the same prefix `/api/v1/golden-records` because they handle nested paths (`/:id/versions`, `/:id/audit`).

## Prisma Schema Notes

- **Never run `prisma migrate`** — schema is owned by mdm_gold (Module 2). Running migrations here would create duplicate tables or break Module 2's migrations.
- Run `npx prisma db pull --print` to verify schema alignment after Module 2 updates.
- Run `npm run prisma:generate` after any schema change to regenerate the TypeScript client.
- The schema file maps exactly to Module 2's golden DB tables: `golden_records`, `golden_record_versions`, `golden_record_audits`, `processing_runs`.

## Frontend Key Patterns

**TanStack Query keys** follow the pattern `['resource-name', id_or_filters]`:
```typescript
queryKey: ['golden-records', { search, status, page }]
queryKey: ['golden-record', id]
queryKey: ['golden-record-audit', id, { fieldPath, changeType, page }]
```

**DiffViewer component** — this is the most complex frontend component. It:
1. Fetches all versions for the record (up to 100) to populate version selector dropdowns
2. On "Compare" click, fetches the audit rows for the selected `toVersion` (not a full diff endpoint — it uses the audit log which already has old/new values per field)
3. Renders a color-coded table: green rows for ADDED, red for REMOVED, yellow for CHANGED

**GoldenPayload type** — the `payload` JSONB column from Module 2 is typed as `GoldenPayload` in `src/types/index.ts`. If Module 2 adds new payload sections, update this type to match. The UI components that render payload data are in `GoldenRecordDetailPage.tsx` — sub-components `RooftopTab`, `ContactsTab`, `OemTab`, `LicensingTab`, `BankingTab`.

**Debounced search** — `GoldenRecordsListPage` and `GoldenRecordAuditPage` use `useDebounce(value, 300)` before passing the search term to TanStack Query. Don't trigger API calls on every keystroke.

## Code Conventions

**Response envelope** — same as mdm_soe:
```typescript
// Paginated
res.json({ success: true, data: items, pagination: { page, limit, total, totalPages } });
// Single item
res.json({ success: true, data: item });
```

**Zod for query params only** — there are no request bodies in this module. Zod is used exclusively for validating/coercing query string parameters.

**AppError for not-found** — service layer throws `new AppError(404, '...')` when a record doesn't exist. `error.middleware.ts` catches this and returns the correct HTTP status.

## Common Tasks

**Add a new filter to the golden records list:**
1. Add the field to `QueryGoldenRecordSchema` in `dto/query-golden-record.dto.ts`
2. Add it to the `where` clause in `golden-records.repository.ts`
3. Add it to `GoldenRecordFilters` interface in `frontend/src/api/golden-records.ts`
4. Add the UI control in `GoldenRecordsListPage.tsx`

**Add a new tab to GoldenRecordDetailPage:**
1. Add a new `TabsTrigger` and `TabsContent` in `GoldenRecordDetailPage.tsx`
2. Create a sub-component function (following the pattern of `RooftopTab`, `ContactsTab`, etc.)
3. Pull data from `record.payload` — no new API call needed unless it's a separate resource

**Verify the Prisma schema matches Module 2:**
```bash
cd backend && npx prisma db pull --print
```
Compare the output to `prisma/schema.prisma`. If there are new columns, add them to the schema and re-run `npm run prisma:generate`.
