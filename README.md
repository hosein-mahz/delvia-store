# DELVIA Store

A Persian-first, RTL storefront and administration panel built with Next.js App Router, TypeScript, Prisma, and PostgreSQL. Public product/category content and brand settings are read from the database; the public brand resolver falls back to the static defaults in `src/config/brand.config.ts` when records are missing or PostgreSQL is unavailable.

This README describes **local development and local production-build checks only**. No hosting, domain, or DNS setup is part of this project phase.

## Requirements

- Node.js 20.9 or newer and npm
- PostgreSQL 18.x (or a compatible PostgreSQL version) running locally
- A local database, e.g. `delvia_dev`

## Install dependencies

From the repository root:

```bash
npm ci
```

## Configure the local environment

Copy `.env.example` to `.env` and replace the local PostgreSQL password and secret values. On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

At minimum, set `DATABASE_URL` to your local PostgreSQL database and set `AUTH_SECRET` (or `NEXTAUTH_SECRET`) to a long random secret. For local use, `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` should normally both be `http://localhost:3000`. The seed email/password can be overridden using `SEED_OWNER_EMAIL` and `SEED_OWNER_PASSWORD`. Do not commit `.env` or put real credentials in source control.

## Start PostgreSQL and initialize the database

Start the PostgreSQL service using the service manager or installation method for your operating system. Create the local database if it does not already exist. For example, using `psql` as a local PostgreSQL administrator:

```sql
CREATE DATABASE delvia_dev;
```

Update `DATABASE_URL` in `.env` to reference that database, then apply the Prisma schema and seed the local development records:

```bash
npx prisma db push
npm run db:seed
```

This repository currently uses `prisma db push`; it does not contain a Prisma migrations history. `db push` synchronizes the schema from `prisma/schema.prisma` to the local database. Before adopting a production migration workflow, create and review migrations separately rather than treating this local setup command as a deployment procedure.

The seed creates the food/apparel/beauty brand records and a development owner account. Unless overridden in `.env`, the development admin credentials are:

- **Email:** `owner@example.com`
- **Password:** `ChangeMe123!`

Open `/login` (or `/admin`, which requires authentication) to sign in. These are local seed defaults, not credentials to use for a publicly accessible environment.

Optional database helpers:

```bash
npm run db:generate  # Regenerate Prisma Client
npm run db:studio    # Open Prisma Studio
```

## Run the local development server

```bash
npm run dev
```

Visit <http://localhost:3000>. The public site includes the home page and `/food` storefront, with category and product routes backed by active database records. The admin panel is at `/admin`; only database users with the `OWNER` or `ADMIN` role can access it.

Admin brand settings are stored in the `Brand` table and are consumed by public branding, page metadata, theme colors, and organization/product structured data. If the database brand rows are absent or the query fails, static defaults are used so the public site can still render.

## Checks and local production build

```bash
npm run lint
npm run typecheck
npm run build
```

To run the locally built application after a successful build:

```bash
npm run start
```

The build may need valid local environment variables and a reachable PostgreSQL database for database-backed routes. Stripe variables in `.env.example` are optional placeholders for payment integration and are not required for normal local storefront/admin use.

## Environment variables

See `.env.example` for documented values:

- `DATABASE_URL` — required Prisma/PostgreSQL connection string.
- `AUTH_SECRET` or `NEXTAUTH_SECRET` — authentication signing secret; use a unique random value.
- `NEXTAUTH_URL` — local app URL used for authentication callbacks.
- `NEXT_PUBLIC_SITE_URL` — canonical base URL for sitemap, robots, and JSON-LD (localhost for local development).
- `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` — optional local owner account overrides.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — optional payment integration values.

## Internal admin API

Private admin endpoints require `x-api-key: <DELVIA_ADMIN_API_KEY>`. The key is read only from the server environment; requests are rejected if it is missing or the environment variable is unset.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/categories` | List active categories. |
| `POST` | `/api/admin/upload` | Upload a JPEG, PNG, WebP, GIF, or AVIF image as `multipart/form-data` using the `file` field (maximum 10 MB). Files are saved under `public/uploads/products/`. |
| `GET` | `/api/admin/products` | List/filter products; supports `q`, `categoryId`, `vertical`, `status`, `page`, and `limit` query parameters. |
| `POST` | `/api/admin/products` | Create a product. Required fields: `faName`, `enName`, `slug`, `price`, `stock`, `categoryId`, and `vertical`. Optional fields include `brandName` and `images` (URL array). New API products are always created as inactive drafts. |
| `PATCH` | `/api/admin/products/:id/publish` | Explicitly publish a product. This is separate from creation. |

The product status and `brandName` fields are part of the Prisma schema. After reviewing the schema change, apply it to the local database before using these routes. Do not publish products except by explicitly calling the publish endpoint.

### API smoke test

Start the app with `npm run dev` in one terminal. Set `DELVIA_ADMIN_API_KEY` in the ignored local `.env`, then run this from the repository root in another terminal (Node 20.9+):

```bash
node --env-file=.env scripts/smoke-admin-api.mjs
```

The script calls `GET /api/admin/categories` and prints the JSON response. To use a different local API origin, set `DELVIA_ADMIN_API_BASE_URL` before running it.

## Local-only scope

This project setup does not deploy the application, configure a domain, connect a hosting provider, or modify DNS. Keep local credentials in `.env`, which should remain untracked.
