# Architecture

## Current status

TokenTrim is in its initial implementation stage. The repository has an Express
API scaffold, a Next.js starter app, and a shared Drizzle/Neon database package.
The API currently serves a health response; workload processing and report
generation are not implemented.

## Components

### Monorepo

- pnpm workspaces include `apps/*` and `packages/*`.
- Root scripts use Turborepo for `dev`, `build`, `lint`, and `check-types`.
- Node.js `>=24` and pnpm `11.25.0` are declared in the root package manifest.

### Web application

`apps/web` uses Next.js 16 and React 19. Its current page is the default
Turborepo/Next.js starter experience and does not make API requests.

### API

`apps/api` uses Express 5 and TypeScript. `src/index.ts` loads `dotenv/config`,
imports the Express app, and starts the server using `PORT` or the default
`3000`.

The Express app:

- Enables JSON request parsing with `express.json()`.
- Mounts a health response at `/api/health`.
- Registers `globalErrorHandler` after the route.

`HttpError` and `httpResponse` utilities also exist. The current health route
does not use `httpResponse`, and there are no workload or report endpoints.
Although `apps/api/package.json` depends on `@repo/db`, the API source does not
currently import the database client.

### Database package

`packages/db` is the `@repo/db` workspace package. It creates a Drizzle ORM
client using `@neondatabase/serverless` with Drizzle's Neon HTTP driver. The
client reads `DATABASE_URL` and throws if it is missing when the client module
is imported.

Drizzle Kit reads `DATABASE_URL` through `dotenv/config`, scans
`src/schemas/*.schema.ts`, and is configured to write migrations under
`packages/db/drizzle`.

The schema definitions exist, but the migration journal has no entries and no
SQL migration files are currently present. No API request currently performs a
database query.

## Database design

### `reports`

`report.schema.ts` defines:

- UUID primary key `id` with a generated default.
- Unique `public_id`.
- `status` as `VARCHAR(20)`, defaulting to `pending`.
- `input_mode` as `VARCHAR(32)`.
- `workloads` as required JSONB; `results` and `assumptions` as nullable JSONB.
- Current/optimized monthly cost and monthly/annual savings as nullable NUMERIC.
- `created_at` and `updated_at` timestamps.

The status and input-mode columns are VARCHAR columns without database enum or
check constraints.

### `leads`

`leads.schema.ts` defines:

- UUID primary key `id` with a generated default.
- Required `report_id`, referencing `reports.id`.
- Required `email` and `spend_band`.
- Nullable `company` and `role`.
- `created_at` with a database default of the current time.

The schema does not automatically create leads. The intended application flow
is to insert a lead only after someone submits their email after viewing a
report; that endpoint and behavior are not implemented.

## Environment configuration

- `packages/db/.env.example` contains an empty `DATABASE_URL` placeholder.
  Drizzle Kit loads the package-local `.env` when its commands run.
- `apps/api/.env.example` is currently empty. The API reads `PORT`, defaulting
  to `3000`.
- The database client reads `DATABASE_URL` from the process environment.
  Because the API does not import the client yet, its current health endpoint
  does not initialize a database connection.

Both `apps/web` and the API default to port `3000`; running both dev tasks
concurrently currently requires resolving that collision.

## Initial data flow

1. The API entry point loads environment variables and starts the Express app.
2. Express parses JSON requests and serves the current health response.
3. Errors reaching the registered error middleware are logged and returned as
   an HTTP error response.
4. Separately, `@repo/db` can construct a Neon/Drizzle client from
   `DATABASE_URL`, with the report and lead schemas attached. API routes do not
   yet call this client.

```mermaid
flowchart LR
  browser["Browser"]
  web["apps/web<br/>Next.js starter"]
  api["apps/api<br/>Express server"]
  middleware["JSON parser and error middleware"]
  health["/api/health<br/>static health response"]
  db["@repo/db<br/>Drizzle + Neon HTTP client"]
  neon["Neon PostgreSQL"]
  reports["reports"]
  leads["leads"]

  browser --> web
  browser --> api
  api --> middleware
  middleware --> health
  db --> neon
  neon --> reports
  neon --> leads
  leads -->|"report_id references reports.id"| reports
  api -. "Database client not imported by API source" .-> db
  web -. "API integration not implemented" .-> api
```

## Planned work

The next planned work is to add workload APIs, Zod validation, and begin the
deterministic cost engine. LLM integration, email capture, report persistence,
and the product UI are not implemented.
