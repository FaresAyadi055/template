# AppBase Backend

Generic API server (Hono + Drizzle + Turso/Better Auth) — PocketBase-style starter with minimal user/admin CRUD.

## Setup

```sh
pnpm install
```

Copy `.env.example` to `.env` and fill in required variables:

```sh
PORT=8787
TURSO_SQLITE_DATABASE_URL=
TURSO_TOKEN=
CORS_ORIGIN=http://localhost:5173
RESEND_API_KEY=
RESEND_FROM="AppBase <contact@example.com>"
BETTER_AUTH_API_KEY=change-me-min-32-chars-long-secret!!
BETTER_AUTH_URL=http://localhost:8787
FRONTEND_URL=http://localhost:5173
```

When Turso is not configured, the API falls back to a local SQLite database
(`../database/app.db`, `USE_LOCAL_DB=true`).

## Dev

```sh
pnpm dev        # API server with watch (tsx)
pnpm db:seed    # Seed admin demo account
pnpm db:migrate:manual # Create tables (local SQLite)
```

**Demo credentials:** `admin@example.com` / `password123`

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API server with watch |
| `pnpm start` | Start API server (production) |
| `pnpm dev:worker` | Run Cloudflare Worker locally |
| `pnpm deploy` | Deploy Cloudflare Worker |
| `pnpm db:generate` | Generate Drizzle migration |
| `pnpm db:push` | Push schema to Turso |
| `pnpm db:migrate:manual` | Run manual migrations |
| `pnpm db:seed` | Seed demo data |
| `pnpm typecheck` | TypeScript check |

## Stack

- **Runtime:** Node.js via `@hono/node-server` or Cloudflare Workers
- **Framework:** Hono
- **ORM:** Drizzle + `@libsql/client`
- **Auth:** Better Auth (email/password + Google/Facebook OAuth + OTP verification/reset)
- **Email:** Resend (OTP codes)
- **Database:** Turso (libSQL/SQLite)