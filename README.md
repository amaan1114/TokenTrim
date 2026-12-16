# TokenTrim

TokenTrim is an early-stage LLM cost optimizer. Its intended purpose is to help
teams describe LLM workloads, compare current and optimized monthly spend, and
review potential savings.

The repository currently contains the monorepo scaffold, a small Express API,
and shared Drizzle/Neon database setup. The workload analysis and report
experience are not implemented yet; the web app is still the Next.js starter
page.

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

The API's `apps/api/.env.example` is currently empty. The API reads `PORT` and
defaults to `3000`. The web app also uses port `3000`, so the two apps cannot
currently be started together without resolving their port configuration.

The API does not currently import or query `@repo/db`; setting `DATABASE_URL`
in the API environment is therefore not needed for its existing health
endpoint. A future API integration will need that variable in the API process
environment as well.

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

Implemented: the API process, JSON request parsing, `/api/health` response,
global error middleware, shared Neon/Drizzle client setup, and initial
`reports`/`leads` schema definitions.

Planned or not implemented: workload/report APIs, request validation with Zod,
the deterministic cost engine, LLM integration, email capture behavior, and a
TokenTrim-specific web experience. The database schemas are not yet used by API
routes, and no SQL migration files have been generated.
