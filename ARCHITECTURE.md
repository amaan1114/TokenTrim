# Architecture

## Current status

TokenTrim has an Express API, a Next.js web app, and a shared Drizzle/Neon
database package. The API has Groq-backed workload extraction, validated report
creation integrated with the deterministic cost engine, public report
retrieval, lead capture, and Resend-based report-link delivery. The web app
covers the full journey (landing page, workload input, analysis progress, public
report, lead capture) and talks to the API through a same-origin proxy.

## Components

### Monorepo

- pnpm workspaces include `apps/*` and `packages/*`.
- Root scripts use Turborepo for `dev`, `build`, `lint`, and `check-types`.
- Node.js `>=24` and pnpm `11.25.0` are declared in the root package manifest.

### Web application

`apps/web` uses Next.js 16 (App Router), React 19, and Tailwind CSS 4. Routes:

- `/`: landing page.
- `/analyze`: a structured form (React Hook Form + Zod, mirroring
  `workloadSchema`) or a plain-English box. Both lead to an analysis screen that
  calls the API and then navigates to the report.
- `/reports/[id]`: the report, where `id` is the report's `publicId`. It renders
  only the fields of the public projection. A lead form appears only in the
  browser that created the report.

Folders: `lib/` holds only the API layer (`axios.ts`, `api/reports.ts`,
`api/leads.ts`, plus the example prompts); `hooks/`, `utils/`, `validations/`,
`constants/`, `types/`, and `components/` hold everything else.

The API has no CORS middleware, so the browser calls same-origin `/api/*` and
`next.config.js` rewrites it to `API_URL` (default `http://localhost:8080`). The
axios instance unwraps the API's `{ success, message, data }` envelope and turns
failures into an `Error` carrying the server's message and HTTP status.

The `publicId` is a bcrypt hash, so it contains `$` and `/`. URLs and API paths
percent-encode it, and the report page decodes the route parameter before
requesting the report.

`POST /api/reports` returns the stored row. The web app uses its `publicId` for
the report URL and remembers its `id` (UUID) in `localStorage`, because
`GET /api/reports/:publicId` omits the UUID and `POST /api/leads` needs it.

### API

`apps/api` uses Express 5 and TypeScript. `src/index.ts` loads `dotenv/config`,
imports the Express app, and starts the server using `PORT` or the default
`3000`. `apps/api/.env.example` sets `PORT=8080` so it does not collide with the
web app.

The Express app enables JSON and URL-encoded form parsing, mounts a health
response at `/api/health`, mounts the report router at `/api/reports` and the
leads router at `/api/leads`, and registers `globalErrorHandler` after the
routes. Its endpoints are:

- `POST /api/reports/intake/extract`: accepts a JSON body containing `text`, invokes
  Groq structured output, and validates the response with `workloadSchema`.
- `POST /api/reports`: validates workload fields with `workloadSchema`.
  URL-encoded numeric values are converted from strings before validation.
  The service passes the validated workload to the cost optimization engine,
  hashes a random UUID with bcryptjs after optimization succeeds, and passes
  the workload and result to the repository. Engine validation failures are
  converted to HTTP 400 responses.
- `GET /api/reports/models`: returns `MODEL_CATALOG` using the API's standard response
  envelope.
- `GET /api/reports/:publicId`: retrieves the public allowlisted report projection.
- `POST /api/leads`: validates contact fields, stores a lead linked to the
  report UUID, resolves that report's public ID, and sends a report link to the
  submitted email through Resend.

The public report API currently uses `GET /api/reports/:publicId`. The requested
`GET /api/public/reports/:publicId` path is not registered.

For public retrieval, `getPublicReportRepo` looks up the row by `publicId` and
selects only calculation results and summary cost columns.
`getPublicReportService` projects the response to public summary, breakdown,
recommendations, assumptions, and optimization/configuration notes. It omits
the database UUID, public ID, raw `workloads`, and lead data; the query does not
join the leads table. This endpoint is unauthenticated, so anyone with the
public ID can read the projected report.

The API imports the database through the report repository. The database
client throws if `DATABASE_URL` is missing when imported, so the API process
needs it; see the database package below for where it is read from.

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
client using `@neondatabase/serverless` with Drizzle's Neon HTTP driver. When
the client module is imported it loads `packages/db/.env` with `dotenv`, using a
path relative to the module (not the process's working directory), then reads
`DATABASE_URL` and throws if it is missing. A variable that is already set in
the environment is not overridden. The package is consumed through its built
output (`dist`), so changes to `src` need `pnpm --filter @repo/db build`.

Drizzle Kit reads `DATABASE_URL` through `dotenv/config`, scans
`src/schemas/*.schema.ts`, and is configured to write migrations under
`packages/db/drizzle`.

The report repository inserts a workload and optimizer result into `reports`
when the optimizer returns a result. A generated migration
(`drizzle/0000_*.sql`) is present; the `reports` and `leads` tables exist in the
connected database.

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
- Required `email`.
- Nullable `company`, `role`, and `spend_band`.
- `created_at` with a database default of the current time.

The API inserts a lead after the user submits the lead form. `reportId` and
`email` are required; `company`, `role`, and `spendBand` are nullable optional
fields. It then emails the user a public report URL. The current schema has no
name column, so the form does not accept a name field.

## Environment configuration

- `packages/db/.env.example` contains an empty `DATABASE_URL` placeholder.
  Drizzle Kit and the database client both load the package-local `.env`.
- `apps/api/.env.example` documents `FRONTEND_URL`, `RESEND_API_KEY`, and
  `RESEND_FROM_EMAIL`. The API also reads `PORT`, defaulting to `3000`,
  `GROQ_API_KEY`, and `GROQ_MODEL` (default `openai/gpt-oss-20b`). Resend
  credentials remain server-side. Email sending fails if required mail
  configuration is missing; lead data is stored before the email request.
  `FRONTEND_URL` should be `<web origin>/reports`, because the emailed link is
  `FRONTEND_URL/<publicId>`.
- The database client reads `DATABASE_URL` from `packages/db/.env` or the
  process environment. The report repository imports the client through the API
  module graph.
- `apps/web/.env.example` documents `API_URL`, the address Next proxies `/api/*`
  to. `turbo.json` lists it under `env` for the `build` and `dev` tasks.

The API's code default port (`3000`) is the web app's port, so keep the API on
`8080` via `PORT`.

## Current data flow

1. The API entry point loads environment variables and starts the Express app.
2. Express parses JSON and URL-encoded requests and mounts the health, report,
   and leads routes.
3. `POST /api/reports/intake/extract` sends the supplied text to Groq using a strict
   JSON schema derived from `workloadSchema`; the returned JSON is checked
   against that Zod schema.
4. `POST /api/reports` normalizes URL-encoded numeric values and validates the
   workload. The service calls `optimizeWorkloads([workload])`; engine
   validation errors become HTTP 400 responses.
5. On successful optimization, the service creates the bcrypt-based public ID
   and the repository inserts the workload and result into `reports` through
   `@repo/db`.
6. `POST /api/leads` validates email and report UUID, inserts the lead, reads
   the linked report's public ID, and sends the user a link at
   `FRONTEND_URL/<publicId>` with Resend. If email delivery fails, the stored
   lead remains; the error reaches `globalErrorHandler`, which logs the error
   and returns a generic server response.
7. `GET /api/reports/models` returns the configured `MODEL_CATALOG`;
   `GET /api/reports/:publicId` returns the public report projection.
8. Errors reaching `globalErrorHandler` are logged and returned as HTTP error
   responses.

Web app flow: the form loads providers and models from `/api/reports/models`.
Submitting the form calls `POST /api/reports`; the English box first calls
`POST /api/reports/intake/extract` and then `POST /api/reports` with the
extracted workload. The app navigates to `/reports/<publicId>`, which calls
`GET /api/reports/:publicId`. The lead form calls `POST /api/leads`. API error
messages are shown to the user as returned.

```mermaid
flowchart LR
  browser["Browser"]
  web["apps/web<br/>Next.js app"]
  api["apps/api<br/>Express server"]
  middleware["JSON and URL-encoded parsers"]
  health["/api/health<br/>static health response"]
  extract["POST /api/reports/intake/extract"]
  create["POST /api/reports"]
  publicReport["GET /api/reports/:publicId"]
  createLead["POST /api/leads"]
  models["GET /api/reports/models"]
  createReportController["createReportController"]
  publicReportController["getPublicReportController"]
  leadController["Lead controller"]
  groq["Groq structured output"]
  schema["workloadSchema<br/>validated workload"]
  leadSchema["createLeadSchema<br/>validated lead"]
  service["createReportService"]
  publicReportService["getPublicReportService"]
  leadService["createLeadService"]
  catalog["MODEL_CATALOG"]
  pricing["MODEL_PRICING"]
  tiers["MODEL_TIERS"]
  optimizer["Cost optimization engine<br/>monthly costs + sequential strategies"]
  repository["Report repository<br/>publicId lookup + safe projection"]
  leadRepository["Lead repository<br/>insert + report publicId"]
  resend["Resend"]
  db["@repo/db<br/>Drizzle + Neon HTTP client"]
  neon["Neon PostgreSQL"]
  reports["reports"]
  leads["leads"]

  browser --> web
  web -->|"/api rewrite"| api
  api --> middleware
  middleware --> health
  middleware --> extract
  middleware --> create
  middleware --> publicReport
  middleware --> createLead
  middleware --> models
  extract --> groq
  extract -. "schema validation" .-> schema
  models --> catalog
  create --> createReportController
  createReportController --> schema
  publicReport --> publicReportController
  publicReportController --> publicReportService
  schema --> service
  service --> optimizer
  catalog --> optimizer
  pricing --> optimizer
  tiers --> optimizer
  optimizer --> service
  service --> repository
  publicReportService --> repository
  createLead --> leadController
  leadController --> leadSchema
  leadSchema --> leadService
  leadService --> leadRepository
  leadRepository --> leads
  leadRepository --> reports
  leadService --> resend
  repository --> db
  db --> neon
  neon --> reports
  neon --> leads
  leads -->|"report_id references reports.id"| reports
```

## Planned work

The public report API is implemented at `GET /api/reports/:publicId`; the
requested `/api/public/reports/:publicId` path remains a gap. Report-link
delivery requires valid Resend credentials, a configured sender, and a
`FRONTEND_URL` that ends in `/reports`. Automated tests do not cover
database-backed report/lead flows, Resend delivery, or the web app. The current
configuration also needs pricing/catalog ID reconciliation (for example,
selecting a catalog model without a pricing entry returns a 400) and a separate
quality policy for easy-request routing before those optimizations can be
active. The public report does not expose the report UUID, so lead capture works
only from the browser that created the report.
