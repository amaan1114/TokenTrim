# @repo/db

Shared PostgreSQL access using Drizzle ORM and Neon’s serverless HTTP driver.

Set `DATABASE_URL` to a Neon connection string in `packages/db/.env`. Drizzle
Kit and the client (`src/client.ts`) both load that file by path, so importing
apps such as `apps/api` do not need their own copy. A `DATABASE_URL` already set
in the process environment takes precedence.

Apps import this package from its built output, so after editing `src/` run
`pnpm --filter @repo/db build`.

Add tables to `src/schemas/`, then run commands from the repository root:

- `pnpm --filter @repo/db db:generate` to generate migrations
- `pnpm --filter @repo/db db:migrate` to apply migrations
- `pnpm --filter @repo/db db:push` to push schema changes directly
- `pnpm --filter @repo/db db:studio` to open Drizzle Studio
