# mdm_downstream — System of Downstream

Module 3 of the Automotive Dealer MDM platform. Read-only full-stack application that surfaces golden records, version history, and audit trails produced by `mdm_gold` (Module 2).

## What It Does

- **Golden Records list** — paginated, searchable by name/group, filterable by status
- **Golden Record detail** — 7-tab view (Overview, Rooftops, Contacts, OEM, Licensing, Banking, Version History)
- **Version diff viewer** — side-by-side field comparison between any two versions with color-coded ADDED/CHANGED/REMOVED rows
- **Full audit trail** — dedicated page per record showing every field-level change across all processing runs; filterable by field path, change type, and date range
- **Processing runs** — list with duration/count stats, drill-in to see affected dealerships
- **Headless REST API** — all data accessible as JSON for external consumers

## Tech Stack

| Layer | Technology |
|---|---|
| Backend runtime | Node.js + Express + TypeScript |
| ORM | Prisma (read-only client) |
| Database | PostgreSQL — `mdm_gold` DB (read-only role) |
| Frontend | React 18 + TypeScript + Vite |
| UI components | Shadcn/UI + Tailwind CSS |
| Data fetching | TanStack Query v5 |
| HTTP client | Axios |

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit DATABASE_URL to point to the mdm_gold PostgreSQL instance (read-only user)

npm install
npm run prisma:generate
npm run dev
# API running at http://localhost:3002
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# UI running at http://localhost:5174
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3002` | Backend HTTP port |
| `DATABASE_URL` | — | PostgreSQL connection string to `mdm_gold` DB |
| `ALLOWED_ORIGINS` | `http://localhost:5174` | CORS allowed origins (comma-separated) |
| `NODE_ENV` | `development` | `development` or `production` |

## Read-Only Database Access

This module requires a **read-only** PostgreSQL user for the `mdm_gold` database. Run the following SQL on the `mdm_gold` instance (the SQL is also in `GITHUB_SETUP.md`):

```sql
CREATE ROLE mdm_downstream_ro WITH LOGIN PASSWORD 'choose_a_strong_password';
GRANT CONNECT ON DATABASE mdm_gold TO mdm_downstream_ro;
GRANT USAGE ON SCHEMA public TO mdm_downstream_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO mdm_downstream_ro;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO mdm_downstream_ro;
```

Then update `DATABASE_URL`:
```
postgresql://mdm_downstream_ro:your_password@localhost:5432/mdm_gold
```

## API Reference

Base URL: `http://localhost:3002/api/v1`

### Golden Records

```
GET /golden-records?search=&recordStatus=&page=1&limit=20
GET /golden-records/stats
GET /golden-records/by-source/:sourceDealershipId
GET /golden-records/:id
```

### Versions

```
GET /golden-records/:id/versions?page=1&limit=20
GET /golden-records/:id/versions/:version
GET /golden-records/:id/versions/diff?from=1&to=3
```

### Audit Trail

```
GET /golden-records/:id/audit?fieldPath=&changeType=&version=&fromDate=&toDate=&page=1&limit=50
GET /golden-records/:id/audit/versions/:version
```

### Processing Runs

```
GET /processing-runs?status=&page=1&limit=20
GET /processing-runs/latest
GET /processing-runs/:id
GET /processing-runs/:id/affected-records?page=1&limit=20
```

### Example Response

```json
// GET /golden-records/:id
{
  "success": true,
  "data": {
    "id": "uuid",
    "sourceDealershipId": "uuid",
    "dealershipLegalName": "Sunrise Ford LLC",
    "dealerGroupName": "Sunrise Auto Group",
    "currentVersion": 4,
    "recordStatus": "ACTIVE",
    "lastChangedAt": "2024-03-15T10:23:00Z",
    "payload": {
      "dealership": { "legal_name": "Sunrise Ford LLC", "primary_phone": "555-100-2000", ... },
      "rooftops": { "VEHICLE_SALES": { ... }, "VEHICLE_SERVICE": { ... } },
      "contacts": { "DEALER_PRINCIPAL": { ... } },
      "oem_relationships": [ ... ],
      "licenses": [ ... ],
      "bank_accounts": [ ... ]
    }
  }
}
```

## Project Structure

```
mdm_downstream/
├── backend/
│   ├── prisma/schema.prisma
│   └── src/
│       ├── modules/
│       │   ├── golden-records/
│       │   ├── golden-record-versions/
│       │   ├── golden-record-audits/
│       │   └── processing-runs/
│       └── shared/
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/{shared,layout,ui}
│       ├── hooks/
│       ├── pages/{golden-records,processing-runs}
│       └── types/
└── docs/architecture/
```

## Security Notes

- Backend enforces `GET`-only routes. There are no mutation endpoints.
- Database user has `SELECT` privileges only — writes are impossible at the DB layer.
- Routing numbers are never stored in the golden DB (excluded by Module 2).
- Bank account numbers surface only the last 4 digits.
- CORS is locked to `ALLOWED_ORIGINS`.
