# MEMORY.md — mdm_downstream (Module 3: System of Downstream)

Persistent project memory. Update this file when important decisions are made, bugs are fixed, or architectural patterns are established.

---

## Read-Only Design Constraint

This module is intentionally read-only at every layer:
- **HTTP layer:** CORS allows only `GET` and `OPTIONS` methods
- **Express routes:** Only `GET` routes are defined in all 4 domain routers
- **PostgreSQL:** Connects via `mdm_downstream_ro` role — `SELECT` only, no `INSERT`/`UPDATE`/`DELETE` privileges
- **Prisma:** Schema is mapped (not migrated) — `prisma migrate` must never be run from this repo

This layered enforcement means a read-only guarantee even if someone accidentally adds a write route: the DB role will reject it.

---

## DiffViewer Implementation Notes

The `DiffViewer` component does **not** call the `/versions/diff` endpoint (which returns two full snapshots). Instead, it calls `/audit/versions/:version` which returns the pre-computed field-level changes already stored in `golden_record_audits`.

Why: The audit rows are already the canonical diff — they were written by Module 2's `ComparatorService` at processing time. Re-diffing two snapshots client-side would be redundant and potentially inconsistent. The audit-based approach shows exactly what Module 2 recorded as the change.

Implication: The diff view shows changes relative to the **previous** version only (what changed going into version N). It is not a free-form "compare any two arbitrary snapshots" tool. If that capability is needed in the future, it would require calling `/versions/diff` and computing the diff client-side or adding a server-side diff endpoint.

---

## Prisma Schema Alignment with Module 2

This module's `prisma/schema.prisma` must stay in sync with Module 2's actual golden DB tables. Module 2 owns schema migrations via Alembic. When Module 2 adds columns:

1. Module 2 runs an Alembic migration
2. This module needs: `npx prisma db pull --print` to inspect changes, then manually update `schema.prisma`, then `npm run prisma:generate`
3. If the new column is surfaced in the payload, also update `GoldenPayload` type in `frontend/src/types/index.ts`

**Coordination needed:** There is currently no automated sync between Module 2's Alembic migrations and this module's Prisma schema. This is a known operational gap — it requires manual verification after any Module 2 schema change.

---

## Golden Payload Type Contract

`GoldenPayload` in `frontend/src/types/index.ts` is a TypeScript interface that reflects the JSONB structure built by Module 2's `SnapshotBuilderService`. If Module 2 adds a new payload section (e.g., a new entity type), the process is:

1. Module 2 updates `snapshot_builder.py`
2. This module updates `GoldenPayload` in `types/index.ts`
3. Add a new tab/section in `GoldenRecordDetailPage.tsx`

The UI does not crash on unknown payload fields (it just won't display them), but it also won't show them without the type update.

---

## Version Diff vs. Audit Trail — Conceptual Distinction

These are two different views of the same underlying data, and it's easy to conflate them:

| | Version History (DiffViewer) | Audit Trail page |
|---|---|---|
| **URL** | `/golden-records/:id` → Versions tab | `/golden-records/:id/audit` |
| **Granularity** | Per-version (what changed in v3?) | All versions paginated together |
| **API used** | `/audit/versions/:version` | `/audit?fieldPath=&changeType=&page=` |
| **Filter options** | None (shows all changes for selected version) | fieldPath, changeType, date range |
| **Use case** | "What specifically changed when v3 was written?" | "When did primary_phone last change?" |

Both use the same `golden_record_audits` table. The audit trail page is the more powerful query interface; the version diff is the more focused per-version view.

---

## Processing Run "Affected Records" Query

The `getAffectedRecords` endpoint uses `distinct(['goldenRecordId'])` on the `golden_record_audits` table to find which golden records had field changes in a given run. It counts audit rows (not distinct records) for the total count, which means the pagination total reflects individual audit rows while the returned data is de-duplicated by golden record.

This is a known inconsistency in the pagination count. If precise distinct-record pagination is needed, a `COUNT(DISTINCT golden_record_id)` subquery would be more accurate. The current implementation is pragmatic for typical run sizes.

---

## Frontend Route Structure

```
/                              → redirect to /golden-records
/golden-records                → GoldenRecordsListPage
/golden-records/:id            → GoldenRecordDetailPage (7-tab)
/golden-records/:id/audit      → GoldenRecordAuditPage
/processing-runs               → ProcessingRunsListPage
/processing-runs/:id           → ProcessingRunDetailPage
```

The "Full Audit Trail" button in `GoldenRecordDetailPage` links to `/golden-records/:id/audit`. The back-navigation uses breadcrumbs defined in `PageHeader`.

---

## Security Notes

- Routing numbers are never stored in the golden DB by Module 2. This module cannot expose them even if it tried.
- Bank account numbers are displayed as last-4 digits only (`••••{last4}`) — enforced in `BankingTab` in `GoldenRecordDetailPage.tsx`.
- The read-only PostgreSQL role (`mdm_downstream_ro`) was provisioned during Module 2 setup. The SQL is in `GITHUB_SETUP.md`.

---

## Known Limitations / Future Work

- **No real-time updates** — the UI does not auto-refresh. TanStack Query `staleTime` is 30 seconds. Users need to reload the page to see the latest processing run results.
- **No export** — no CSV/Excel export of golden records or audit trails. This is a candidate for Phase 2.
- **No deep-link to specific tab** — the 7-tab detail page does not encode the active tab in the URL. Browser back/forward does not remember which tab was open.
- **No comparison across non-adjacent versions** — the DiffViewer shows changes recorded at version N (relative to N-1). There is no "diff v1 vs v5" full snapshot comparison in the UI.
- **No auth** — same Phase 1 assumption as Module 1. All golden record data is accessible without authentication. Add auth at the Express middleware layer before production deployment.

---

## Environment Notes

- Backend default port: **3002**
- Frontend default port: **5174** (Vite), proxies `/api` → `:3002`
- `DATABASE_URL` must point to the `mdm_gold` PostgreSQL DB using the `mdm_downstream_ro` read-only role
- Backend port 3002 was chosen to avoid collision with mdm_soe (:3001) and mdm_gold FastAPI (:8001)
