# Architecture

## Current status

TokenTrim is in its initial implementation stage. The repository has an Express
API, a Next.js starter app, and a shared Drizzle/Neon database package. The API
has a Groq-backed workload extraction endpoint and a validated report-creation
path. Report persistence is wired but gated because the cost optimization
engine is still a stub. The report retrieval and model-list handlers are not
implemented.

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

The Express app enables JSON and URL-encoded form parsing, mounts a health
response at `/api/health`, mounts the report router at `/api`, and registers
`globalErrorHandler` after the routes. The report router declares:

- `POST /api/intake/extract`: accepts a JSON body containing `text`, invokes
  Groq structured output, and validates the response with `workloadSchema`.
- `POST /api/reports`: validates workload fields with `workloadSchema`.
  URL-encoded numeric values are converted from strings before validation.
  The service hashes a random UUID with bcryptjs, calls the cost optimization
  engine, and passes the workload and result to the repository.
- `GET /api/reports/:id` and `GET /api/models`: routes are registered, but
  their controller functions are empty.

The cost optimization engine currently returns `undefined`. The report service
responds with HTTP 501 in that case, before calling the repository, so the
report insert is not yet reached. The repository implementation maps a
successful result into the `reports` table.

The API imports the database through the report repository. The database
client reads `DATABASE_URL` and throws if it is missing when imported, so this
configuration is required by the API process.

### Database package

`packages/db` is the `@repo/db` workspace package. It creates a Drizzle ORM
client using `@neondatabase/serverless` with Drizzle's Neon HTTP driver. The
client reads `DATABASE_URL` and throws if it is missing when the client module
is imported.

Drizzle Kit reads `DATABASE_URL` through `dotenv/config`, scans
`src/schemas/*.schema.ts`, and is configured to write migrations under
`packages/db/drizzle`.

The report repository inserts a workload and optimizer result into `reports`
when the optimizer returns a result. The migration journal has no entries and
no SQL migration files are currently present.

## Database design

### `reports`

`report.schema.ts` defines:

- UUID primary key `id` with a generated default.
- Unique `public_id`.
- `status` as `VARCHAR(20)`, defaulting to `pending`.
- `input_mode` as `VARCHAR(32)`; the report repository currently writes
  `form`.
- `workloads` as required JSONB; `results` and `assumptions` as nullable JSONB.
- Current/optimized monthly cost and monthly/annual savings as nullable NUMERIC.
- `created_at` and `updated_at` timestamps.

The repository stores the submitted workload as a one-item `workloads` array,
the complete optimization result in `results`, its assumptions in
`assumptions`, and the four summary cost values in the corresponding NUMERIC
columns. The optimizer result contract also includes savings percentage,
savings breakdown, recommendations, and alternatives; these remain in the
`results` JSONB value.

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
  to `3000`, plus `GROQ_API_KEY` and `GROQ_MODEL` (default
  `openai/gpt-oss-20b`).
- The database client reads `DATABASE_URL` from the process environment.
  The report repository imports the client through the API module graph.

Both `apps/web` and the API default to port `3000`; running both dev tasks
concurrently currently requires resolving that collision.

## Current data flow

1. The API entry point loads environment variables and starts the Express app.
2. Express parses JSON and URL-encoded requests and mounts the health and
   report routes.
3. `POST /api/intake/extract` sends the supplied text to Groq using a strict
   JSON schema derived from `workloadSchema`; the returned JSON is checked
   against that Zod schema.
4. `POST /api/reports` normalizes URL-encoded numeric values and validates the
   workload. Its service generates a bcrypt-based public ID and calls the
   optimizer. Since the optimizer currently returns `undefined`, the service
   responds with HTTP 501 and does not call the repository.
5. Once an optimizer result is available, the repository can insert the
   workload and result into `reports` through `@repo/db`.
6. Errors reaching `globalErrorHandler` are logged and returned as HTTP error
   responses.

```mermaid
flowchart LR
  browser["Browser"]
  web["apps/web<br/>Next.js starter"]
  api["apps/api<br/>Express server"]
  middleware["JSON and URL-encoded parsers"]
  health["/api/health<br/>static health response"]
  extract["POST /api/intake/extract"]
  create["POST /api/reports"]
  groq["Groq structured output"]
  optimizer["Cost optimization engine<br/>stub: no result yet"]
  repository["Report repository"]
  db["@repo/db<br/>Drizzle + Neon HTTP client"]
  neon["Neon PostgreSQL"]
  reports["reports"]
  leads["leads"]

  browser --> web
  browser --> api
  api --> middleware
  middleware --> health
  middleware --> extract
  middleware --> create
  extract --> groq
  create --> optimizer
  optimizer -. "no result; service returns HTTP 501" .-> repository
  repository --> db
  db --> neon
  neon --> reports
  neon --> leads
  leads -->|"report_id references reports.id"| reports
  web -. "API integration not implemented" .-> api
```

## Planned work

The next planned work is to implement `GET /api/reports/:id` and
`GET /api/models`, build the deterministic cost optimization engine, integrate
its calculations into report creation, and test the complete creation and
retrieval flow. Email capture and product UI integration are not implemented.
