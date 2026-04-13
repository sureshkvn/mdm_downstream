# GitHub Setup — mdm_downstream

## 1. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `mdm_downstream`
3. Description: `MDM System of Downstream — Read-only golden records viewer`
4. Private (recommended)
5. Do NOT initialize with README (we have one)
6. Create repository

## 2. Initialize and Push

Extract the tar.gz, then run from the project root:

```bash
cd mdm_downstream
git init
git add .
git commit -m "feat: initial mdm_downstream — System of Downstream"
git branch -M main
git remote add origin https://github.com/<your-username>/mdm_downstream.git
git push -u origin main
```

## 3. Create Read-Only PostgreSQL Role for mdm_gold

Run this SQL on your `mdm_gold` PostgreSQL instance (the same DB used by Module 2):

```sql
-- Create the read-only role
CREATE ROLE mdm_downstream_ro WITH LOGIN PASSWORD 'choose_a_strong_password';

-- Grant connection
GRANT CONNECT ON DATABASE mdm_gold TO mdm_downstream_ro;

-- Grant schema usage
GRANT USAGE ON SCHEMA public TO mdm_downstream_ro;

-- Grant SELECT on all existing tables
GRANT SELECT ON ALL TABLES IN SCHEMA public TO mdm_downstream_ro;

-- Ensure future tables are also accessible
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT ON TABLES TO mdm_downstream_ro;
```

## 4. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="postgresql://mdm_downstream_ro:choose_a_strong_password@localhost:5432/mdm_gold?schema=public"
ALLOWED_ORIGINS="http://localhost:5174"
```

## 5. Install and Run (Backend)

```bash
cd backend
npm install
npm run prisma:generate
npm run dev
```

Verify: `curl http://localhost:3002/health`

## 6. Install and Run (Frontend)

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5174

## 7. Verify Alignment with mdm_gold Schema

After connecting to the DB, run this to ensure Prisma is in sync with the actual tables:

```bash
cd backend
npx prisma db pull --print
```

If the output shows differences from `prisma/schema.prisma`, it means Module 2 has added or modified columns. Update the schema to match, then re-run `npm run prisma:generate`.

**Note:** Never run `npx prisma migrate` from this repo. Only Module 2 owns schema migrations.

## 8. Production Deployment Notes

- Set `NODE_ENV=production` in backend `.env`
- Set `ALLOWED_ORIGINS` to your production frontend domain
- Use a secret manager (Doppler, AWS Secrets Manager, etc.) instead of `.env` files
- The frontend build is a static SPA: `cd frontend && npm run build` → serve `dist/` from Nginx/CDN
