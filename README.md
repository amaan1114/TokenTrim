# TokenTrim

TokenTrim is an early-stage LLM cost optimizer. Its intended purpose is to help
teams describe LLM workloads, compare current and optimized monthly spend, and
review potential savings.

The repository contains the monorepo scaffold, an Express API, shared
Drizzle/Neon database setup, and a deterministic API-side cost engine with
report persistence. The web app is still the Next.js starter page, so the
TokenTrim-specific report experience is not implemented yet.

## Current technology

- Node.js `>=24`, pnpm `11.25.0`, and Turborepo `2.11`
- TypeScript `7`
- API: Express `5`, `tsx`, and `dotenv`
- Database package: Drizzle ORM, Drizzle Kit, and Neon serverless PostgreSQL
- Web: Next.js `16` and React `19`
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

The API reads `PORT` and defaults to `3000`. The web app also uses port `3000`,
so the two apps cannot currently be started together without resolving their
port configuration. The API initializes `@repo/db` for report persistence, so
`DATABASE_URL` must be available in the API process before it starts.

## Local development and scripts

The root `dev` script runs `turbo run dev` for all packages. Until the API and
web ports are distinct, start them separately:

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
  `GET /api/models`, and a report-creation path wired to Drizzle persistence.
- A deterministic, API-independent cost engine for monthly input/output cost,
  quality-constrained model recommendations, configured cache and batch
  calculations, weighted routing calculations, and the assumed Meterline
  committed-capacity discount.
- Optimization summaries, savings breakdowns, per-workload recommendations,
  assumptions, skipped-optimization reasons, and configuration warnings.

The application is not complete. `GET /api/reports/:id` (public report
retrieval), lead capture, email integration, and the TokenTrim frontend are
still pending. Current pricing configuration has no verified batch multipliers,
and the shared quality candidate policy prevents routing from finding a
cheaper candidate after downgrade selection. No SQL migration files or
database-backed integration tests are present.

See the [cost engine documentation](./apps/api/src/utils/cost-engine/README.md)
for its calculation order, assumptions, and known catalog/pricing gaps.
