# Architecture

## Current status

TokenTrim is in its initial implementation stage. The repository has an Express
API, a Next.js starter app, and a shared Drizzle/Neon database package. The API
has a Groq-backed workload extraction endpoint and a validated report-creation
path integrated with the deterministic cost optimization engine. Report
creation is wired to persistence. The report retrieval handler and
TokenTrim-specific web experience are not implemented; the model-list handler
returns the configured model catalog.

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
  The service passes the validated workload to the cost optimization engine,
  hashes a random UUID with bcryptjs after optimization succeeds, and passes
  the workload and result to the repository. Engine validation failures are
  converted to HTTP 400 responses.
- `GET /api/reports/:id`: the route is registered, but its controller is empty.
- `GET /api/models`: returns `MODEL_CATALOG` using the API's standard response
  envelope.

The API imports the database through the report repository. The database
client reads `DATABASE_URL` and throws if it is missing when imported, so this
configuration is required by the API process.

### Cost optimization engine

`apps/api/src/utils/cost-engine` contains the synchronous
`optimizeWorkloads(workloads, options?)` engine and its calculation modules.
It imports model, price, and model-tier configuration, but does not depend on
Express, Drizzle, PostgreSQL, or external services. This keeps cost calculation
deterministic and independently testable; database persistence remains in the
report repository.

The report controller validates the submitted workload with `workloadSchema`.
`createReportService` passes it to the engine as a one-item workload array.
The engine also validates non-negative integer request/token counts, shares,
the current model ID, and the selected model's pricing. The public engine
accepts multiple workloads even though the current report form submits one.

The engine uses:

- `MODEL_CATALOG` to validate provider/model IDs and obtain model descriptions
  and catalog tiers.
- `MODEL_PRICING` for standard and long-context token prices, optional cache
  prices, and optional batch multipliers.
- `MODEL_TIERS` for the allowed candidates for each task type and quality
  requirement.

Its per-workload flow is sequential:

1. Calculate monthly input/output token volumes and current cost.
2. Select the cheapest candidate with both catalog and pricing entries; retain
   the current model if no eligible candidate is cheaper.
3. Calculate caching savings on the selected model when cache-read and
   cache-write prices are available.
4. Apply batch pricing only to the configured eligible share of uncached input
   and output spend. A null multiplier skips this optimization.
5. Attempt a configurable weighted routing split on the post-batch cost.
6. Apply the assumed Meterline discount once to the remaining spend.

The result includes summary costs and savings, a savings breakdown,
per-workload recommendations with up to three alternatives, assumptions,
skipped-optimization reasons, and configuration warnings. Costs are rounded to
six decimal places after calculation, and the engine caps optimized spend at
the original cost.

Current configuration limits are surfaced rather than guessed. All batch
multipliers are null. Several catalog and pricing IDs do not match, and Google
has cached-input prices but no cache-write prices. Routing uses the same
quality-eligible candidate list as downgrade selection; because downgrade
selects the cheapest candidate, the current flow has no cheaper eligible model
left to route to and skips routing. The Meterline 20% discount and the cache
write/read pattern are explicit assignment/modeling assumptions, not verified
provider or commercial guarantees.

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
   workload. The service calls `optimizeWorkloads([workload])`; engine
   validation errors become HTTP 400 responses.
5. On successful optimization, the service creates the bcrypt-based public ID
   and the repository inserts the workload and result into `reports` through
   `@repo/db`.
6. `GET /api/models` returns the configured `MODEL_CATALOG`.
7. Errors reaching `globalErrorHandler` are logged and returned as HTTP error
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
  models["GET /api/models"]
  reportController["Report controller"]
  groq["Groq structured output"]
  schema["workloadSchema<br/>validated workload"]
  service["createReportService"]
  catalog["MODEL_CATALOG"]
  pricing["MODEL_PRICING"]
  tiers["MODEL_TIERS"]
  optimizer["Cost optimization engine<br/>monthly costs + sequential strategies"]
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
  middleware --> models
  extract --> groq
  extract -. "schema validation" .-> schema
  models --> catalog
  create --> reportController
  reportController --> schema
  schema --> service
  service --> optimizer
  catalog --> optimizer
  pricing --> optimizer
  tiers --> optimizer
  optimizer --> service
  service --> repository
  repository --> db
  db --> neon
  neon --> reports
  neon --> leads
  leads -->|"report_id references reports.id"| reports
  web -. "API integration not implemented" .-> api
```

## Planned work

The report retrieval controller (`GET /api/reports/:id`), lead/email capture,
public report experience, and TokenTrim frontend are not implemented. The
current configuration also needs pricing/catalog ID reconciliation and a
separate quality policy for easy-request routing before those optimizations
can be active. A live database-backed report flow has not been tested, and no
SQL migration files are present.
