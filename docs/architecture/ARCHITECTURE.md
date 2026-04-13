# mdm_downstream — Architecture

## Overview

`mdm_downstream` is the read-only System of Downstream for the Automotive Dealer MDM platform. It consumes the golden records produced by `mdm_gold` (Module 2) and exposes them via a full-stack application and headless REST API.

```
┌─────────────────────┐      ┌───────────────────────┐      ┌─────────────────────────┐
│   mdm_soe           │      │   mdm_gold            │      │   mdm_downstream        │
│   (Module 1)        │─────▶│   (Module 2)          │─────▶│   (Module 3)            │
│   System of Entry   │      │   Master Data         │      │   System of Downstream  │
│   Express + Prisma  │      │   Processor           │      │   Express + Prisma      │
│   React + Vite      │      │   FastAPI + SQLAlchemy│      │   React + Vite          │
│   PostgreSQL (soe)  │      │   PostgreSQL (gold)   │      │   → reads gold DB       │
└─────────────────────┘      └───────────────────────┘      └─────────────────────────┘
```

## Design Principles

**Read-only consumer.** This module never writes to the golden database. The Prisma client is configured with a read-only PostgreSQL role (`mdm_downstream_ro`) and all Express routes are `GET`-only. There are no `POST`, `PUT`, `PATCH`, or `DELETE` endpoints.

**Source of truth is mdm_gold.** The golden records, version history, and audit trail are all owned by Module 2. Module 3 provides views and search over that data without duplicating or caching it.

**No schema migrations.** `prisma migrate` is never run from this repo. The schema is mapped from Module 2's existing tables using `prisma db pull` to verify alignment. Migrations are owned exclusively by `mdm_gold`.

## System Layers

```
Frontend (React + Vite)
  └── Pages: GoldenRecordsList, GoldenRecordDetail, GoldenRecordAudit,
             ProcessingRunsList, ProcessingRunDetail
  └── Components: DiffViewer, ChangeTypeBadge, StatusBadge, Pagination
  └── API layer: TanStack Query v5 over Axios
        │
        │  HTTP GET /api/v1/*
        ▼
Backend (Express + TypeScript + Prisma)
  └── Modules: golden-records, golden-record-versions, golden-record-audits, processing-runs
  └── Pattern: Repository → Service → Controller → Router
  └── Prisma (read-only client) → PostgreSQL (mdm_gold DB)
```

## Module Structure

```
mdm_downstream/
├── backend/
│   ├── prisma/schema.prisma          ← Maps mdm_gold tables (read-only)
│   └── src/
│       ├── modules/
│       │   ├── golden-records/       ← List, get by id, get by source id, stats
│       │   ├── golden-record-versions/ ← List versions, get version, get diff
│       │   ├── golden-record-audits/ ← List audit trail, filter by field/type/date
│       │   └── processing-runs/      ← List runs, get run, get affected records
│       └── shared/                   ← ApiResponse types, pagination utilities
└── frontend/
    └── src/
        ├── api/                      ← TanStack Query API modules
        ├── components/
        │   ├── shared/               ← DiffViewer, ChangeTypeBadge, StatusBadge...
        │   └── layout/               ← AppLayout, Sidebar
        ├── hooks/                    ← useDebounce
        ├── pages/
        │   ├── golden-records/       ← List, Detail (7-tab), Audit
        │   └── processing-runs/      ← List, Detail
        └── types/                    ← TypeScript interfaces matching Prisma models
```

## API Reference

All endpoints are read-only (`GET`). Base: `/api/v1`.

| Endpoint | Description |
|---|---|
| `GET /golden-records` | Paginated list; search, status, group filters |
| `GET /golden-records/stats` | Aggregate counts (total, active, changed 24h) |
| `GET /golden-records/by-source/:sourceId` | Lookup by Module 1 dealership UUID |
| `GET /golden-records/:id` | Full golden record with JSONB payload |
| `GET /golden-records/:id/versions` | Paginated version history |
| `GET /golden-records/:id/versions/:v` | Specific snapshot |
| `GET /golden-records/:id/versions/diff?from=1&to=3` | Two version snapshots for diff |
| `GET /golden-records/:id/audit` | Paginated field-level audit; fieldPath/changeType/date filters |
| `GET /golden-records/:id/audit/versions/:v` | All field changes for a single version |
| `GET /processing-runs` | Paginated list; status/date filters |
| `GET /processing-runs/latest` | Most recent run |
| `GET /processing-runs/:id` | Run detail with counts |
| `GET /processing-runs/:id/affected-records` | Dealerships changed during the run |
| `GET /health` | Liveness check |

## Security Notes

- Backend runs behind a **read-only PostgreSQL role** — no writes are possible even through SQL injection.
- CORS is restricted to `ALLOWED_ORIGINS` (default: `http://localhost:5174`).
- Routing numbers are excluded from the golden DB payload by Module 2 and are therefore never surfaced here.
- Bank account numbers are displayed as last-4 digits only.

## ADRs

- [ADR-001](ADR-001-express-typescript.md) — Express + TypeScript over NestJS
- [ADR-002](ADR-002-prisma-readonly.md) — Prisma read-only client over raw SQL
- [ADR-003](ADR-003-react-vite.md) — React CSR + Vite + Shadcn/UI
- [ADR-004](ADR-004-tanstack-query.md) — TanStack Query v5 for server state
