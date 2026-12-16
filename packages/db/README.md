# @repo/db

Shared PostgreSQL access using Drizzle ORM and Neon’s serverless HTTP driver.

Set `DATABASE_URL` to a Neon connection string in `packages/db/.env` for Drizzle
Kit commands. For applications importing this package, provide `DATABASE_URL`
in the application’s runtime environment.

Add tables to `src/schemas/`, then run commands from the repository root:

- `pnpm --filter @repo/db db:generate` to generate migrations
- `pnpm --filter @repo/db db:migrate` to apply migrations
- `pnpm --filter @repo/db db:push` to push schema changes directly
- `pnpm --filter @repo/db db:studio` to open Drizzle Studio
