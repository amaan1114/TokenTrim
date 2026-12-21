# TokenTrim

TokenTrim is an early-stage LLM cost optimizer. Its intended purpose is to help
teams describe LLM workloads, compare current and optimized monthly spend, and
review potential savings.

The repository contains the monorepo scaffold, an Express API, shared
Drizzle/Neon database setup, a deterministic API-side cost engine with report
persistence, and the Next.js web app: landing page, workload input (form or
plain English), analysis progress, and the public report page, all connected to
the API.

## Current technology

- Node.js `>=24`, pnpm `11.25.0`, and Turborepo `2.11`
- TypeScript `7`
- API: Express `5`, `tsx`, and `dotenv`
- Database package: Drizzle ORM, Drizzle Kit, and Neon serverless PostgreSQL
- Web: Next.js `16`, React `19`, Tailwind CSS `4`, axios, Recharts, Motion, and React Hook Form with Zod
- Shared packages: `@repo/ui`, `@repo/db`, and shared ESLint/TypeScript configs

## Installation

Use Node.js 24 or later and pnpm 11.25.0:

```sh
pnpm install
```

### Environment

`packages/db/.env.example` contains the `DATABASE_URL` placeholder used by
Drizzle Kit. Copy it and provide a Neon PostgreSQL connection string:

```sh
cp packages/db/.env.example packages/db/.env
```

Copy the API environment template and configure `FRONTEND_URL`,
`RESEND_API_KEY`, and `RESEND_FROM_EMAIL` for report-link email delivery (and
`GROQ_API_KEY` for workload extraction). Resend credentials stay in the API
environment and must not be exposed to the browser:

```sh
cp apps/api/.env.example apps/api/.env
```

`@repo/db` loads `packages/db/.env` itself, by path, so `DATABASE_URL` does not
have to be repeated in `apps/api/.env`. A `DATABASE_URL` that is already set in
the process environment takes precedence. The API initializes `@repo/db` for
report persistence and fails to start without a database URL.

`FRONTEND_URL` is used to build the emailed report link as
`<origin of FRONTEND_URL>/shared/<publicId>`. The web app serves the creator's
report at `/reports/<publicId>` and a read-only public view (no email form) at
`/shared/<publicId>`. Set `FRONTEND_URL` to the web app's address, for example
`http://localhost:3000`.

The API reads `PORT` and defaults to `3000` in code, which is the web app's
port. `apps/api/.env.example` sets `PORT=8080`; keep the API on `8080`.

The API has no CORS middleware, so the browser never calls it directly. The web
app calls same-origin `/api/*` and Next rewrites those requests to `API_URL`
(default `http://localhost:8080`, see `apps/web/.env.example`).

## Local development and scripts

The root `dev` script runs `turbo run dev` for all packages. With the API on
`8080` and the web app on `3000`, the two can run side by side. They can also be
started separately:

```sh
pnpm exec turbo run dev --filter=web
pnpm exec turbo run dev --filter=api
```

Other root scripts:

```sh
pnpm build
pnpm check-types
pnpm lint
```

The API also has a `start` script, which runs the compiled server after a build:

```sh
pnpm --filter api start
```

The API imports `@repo/db` from its built output (`packages/db/dist`), so after
changing `packages/db/src` run `pnpm --filter @repo/db build`.

Database package commands (require `DATABASE_URL` for Drizzle Kit):

```sh
pnpm --filter @repo/db db:generate
pnpm --filter @repo/db db:migrate
pnpm --filter @repo/db db:push
pnpm --filter @repo/db db:studio
```

## Implementation status

Implemented so far:

- The API process, `/api/health`, workload extraction, Zod validation,
  `POST /api/reports`, `GET /api/reports/models`, and public report retrieval
  at `GET /api/reports/:publicId`.
- Lead capture at `POST /api/leads`, with email delivery of the report's
  public link through Resend when `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and
  `FRONTEND_URL` are configured.
- A deterministic, API-independent cost engine for monthly input/output cost,
  quality-constrained model recommendations, configured cache and batch
  calculations, weighted routing calculations, and the assumed Meterline
  committed-capacity discount.
- Optimization summaries, savings breakdowns, per-workload recommendations,
  assumptions, skipped-optimization reasons, and configuration warnings.

- The web app (`apps/web`): landing page, `/analyze` (structured form or
  plain-English description), an analysis progress screen, and
  `/reports/<publicId>`. It shows only what the API returns: the summary,
  savings by lever, model recommendations with alternatives, skipped
  optimizations, configuration warnings, and assumptions. The form's providers
  and models come from `GET /api/reports/models`. API calls live in
  `apps/web/lib`.
- A lead form on the report page, shown only in the browser that created the
  report. `GET /api/reports/:publicId` does not return the report's UUID, which
  `POST /api/leads` requires, so the web app remembers it in `localStorage` when
  the report is created.

The application is not complete. Report-link email delivery requires Resend
configuration. Current pricing configuration has no verified batch multipliers,
and the shared quality candidate policy prevents routing from finding a
cheaper candidate after downgrade selection. A generated migration exists in
`packages/db/drizzle`; there are no database-backed integration tests and the
web app has no automated tests. The current public report route is
`GET /api/reports/:publicId`; `GET /api/public/reports/:publicId` is not
registered. The test suite checks lead validation and report-link URL building
but does not test database persistence or Resend delivery.

See the [cost engine documentation](./apps/api/src/utils/cost-engine/README.md)
for its calculation order, assumptions, and known catalog/pricing gaps.
