# TokenTrim

TokenTrim is a free web app that estimates what an LLM workload costs today and
what it could cost after four pricing levers are applied: a cheaper model,
prompt caching, batch pricing and request routing, plus an assumed 20%
committed-capacity discount. It is built for engineers and founders whose LLM
API bill has grown without anyone revisiting the model choice.

It was built as the "LLM Cost Optimizer" Round 1 assignment for Meterline, a
fictional company (see [Assignment context](#assignment-context)). No login is
needed. The report has its own shareable link, and an email is asked for only
after the results are shown.

| | |
| --- | --- |
| Deployed URL | **Not recorded in the repository.** Add it here: `<DEPLOYED_URL>` |
| Demo video | **Not recorded in the repository.** Add it here: `<DEMO_VIDEO_URL>` |
| Repository | `<GITHUB_REPO_URL>` (fill in) |

## Screenshots

The repository contains no screenshot files yet. Add at least three images to a
folder such as `docs/screenshots/` and link them here. Suggested shots:

1. The landing page (`/`).
2. The analysis form or plain-English box (`/analyze`).
3. A finished report (`/reports/<publicId>`): executive summary, savings by
   lever and model recommendations.

## Problem and solution

Most teams pick one model at launch and never revisit it. Simple jobs such as
classification or extraction keep running on a flagship model, and prompt
caching and batch pricing go unused. Working out which cheaper model would do
the same job takes time that nobody has.

TokenTrim takes a workload description and returns, from deterministic code:

- the current monthly cost, from configured per-token prices;
- the cheapest model in the quality tier the user asked for;
- caching, batch and routing savings, applied in a fixed order so savings are
  not double-counted (see [ARCHITECTURE.md](./ARCHITECTURE.md));
- monthly and annual savings, a per-lever breakdown, up to three alternative
  models, and the assumptions and skipped optimizations behind the numbers.

An LLM (Groq) is used in exactly one place: turning a plain-English
description into structured workload fields. All cost maths and
recommendations are plain TypeScript.

## Features

- Structured workload form (provider, model, volume, token sizes, task type,
  quality requirement, cacheable-prefix share, batch-eligible share).
- Plain-English intake via `POST /api/reports/intake/extract` (Groq structured
  output, validated with Zod).
- Deterministic cost engine with a model catalogue for six providers: OpenAI,
  Anthropic, Google, Mistral, DeepSeek and Groq-hosted open-weight models.
- Report page with an "About this report" summary, executive summary, savings
  waterfall and per-lever breakdown, model recommendations with alternatives,
  estimate notes (skipped optimizations) and assumptions.
- Lead capture with optional company, role and spend band, stored in
  PostgreSQL, followed by an email (Resend) containing a link to the report.
- Two report URLs: the creator's link `/reports/<publicId>` (shows the "email
  me this report" form in the browser that created it) and a read-only public
  link `/shared/<publicId>` (never shows the form). The emailed link is the
  public one.

## Technology stack

| Area | Choice |
| --- | --- |
| Monorepo | pnpm workspaces (`apps/*`, `packages/*`), Turborepo |
| Language | TypeScript 7, Node.js `>=24` |
| API | Express 5, Zod 4, bcryptjs, `groq-sdk`, `resend` |
| Database | Neon serverless PostgreSQL, Drizzle ORM and Drizzle Kit (`packages/db`) |
| Web | Next.js 16 (App Router), React 19, Tailwind CSS 4, axios, React Hook Form + Zod, Recharts, Motion |
| Tests | Node's built-in `node:test` runner loaded through `tsx` (API only) |
| Deployment config | Root `vercel.json` (Vercel Services: `api` and `web`) |

`packages/ui`, `packages/eslint-config` and `packages/typescript-config` come
from the Turborepo starter. `@repo/ui` is not imported by the web app.

## Architecture overview

```text
Browser ──► Next.js (apps/web) ──/api/*──► Express (apps/api) ──► Neon PostgreSQL
                                              │                    (reports, leads)
                                              ├──► Groq        (plain-English intake only)
                                              ├──► Resend      (report-link email)
                                              └──► cost engine (pure functions: catalogue,
                                                                pricing, model tiers)
```

The browser only calls same-origin `/api/*`. Locally, Next.js rewrites those
requests to `API_URL`; on Vercel, a top-level rewrite in `vercel.json` routes
`/api/*` to the `api` service. Details, data flow and diagrams are in
[ARCHITECTURE.md](./ARCHITECTURE.md).

## Application workflow

1. The visitor opens `/analyze` and either fills the form or writes a
   description in English.
2. For text input, the web app calls `POST /api/reports/intake/extract`, which
   returns structured workload fields.
3. The web app calls `POST /api/reports` with the workload. The API validates
   it, runs the cost engine, stores the result and returns the report row.
4. The browser opens `/reports/<publicId>`, which calls
   `GET /api/reports/:publicId`.
5. In the browser that created the report, the visitor can submit an email.
   `POST /api/leads` stores the lead and emails the `/shared/<publicId>` link.

## Project structure

```text
apps/
  api/                    Express API
    src/app.ts            Express app (default export for Vercel) and route mounting
    src/index.ts          Local entry point: app.listen(PORT)
    src/config/           models.ts (catalogue), pricing.ts, model-tiers.ts, config.ts (env)
    src/modules/report/   report routes, controller, service, repository, workload.schema.ts
    src/modules/leads/    lead routes, controller, service, repository, leads.schema.ts
    src/utils/cost-engine/  the deterministic engine (see its README.md)
    src/utils/llmExtracter.ts   Groq extraction
    src/utils/shareReportByEmail.ts   Resend email and public-link builder
    test/                 node:test suites
  web/                    Next.js app
    app/                  /, /analyze, /reports/[id], /shared/[id]
    components/           analysis/, reports/, charts/, landing/, layout/, ui/
    lib/                  axios instance and API calls
    hooks/, utils/, validations/, constants/, types/
packages/
  db/                     @repo/db: Drizzle schemas, Neon client, migrations (drizzle/)
  ui/, eslint-config/, typescript-config/   Turborepo starter packages
vercel.json               Vercel Services configuration
```

## Local installation

Requirements: Node.js 24 or later and pnpm 11.25.0 (see `packageManager` in the
root `package.json`).

```sh
pnpm install

# 1. Database connection (Neon connection string)
cp packages/db/.env.example packages/db/.env       # then set DATABASE_URL

# 2. API configuration
cp apps/api/.env.example apps/api/.env             # then fill in the values

# 3. Web configuration (optional: only needed if the API is not on :8080)
cp apps/web/.env.example apps/web/.env

# 4. Create the tables and build the db package
pnpm --filter @repo/db db:migrate
pnpm --filter @repo/db build
```

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `packages/db/.env` (or the process environment) | Neon PostgreSQL connection string. The API and Drizzle Kit fail to start without it. |
| `PORT` | `apps/api/.env` | API port. The code default is `3000`, which collides with the web app, so `.env.example` sets `8080`. |
| `GROQ_API_KEY` | `apps/api/.env` | Required for plain-English extraction. Without it the endpoint returns 503. |
| `GROQ_MODEL` | `apps/api/.env` (optional) | Defaults to `openai/gpt-oss-20b`. |
| `RESEND_API_KEY` | `apps/api/.env` | Required to send report emails. |
| `RESEND_FROM_EMAIL` | `apps/api/.env` | Sender address for report emails. |
| `FRONTEND_URL` | `apps/api/.env` | Address of the web app, for example `http://localhost:3000`. Only its origin is used: emailed links are `<origin>/shared/<publicId>`. |
| `API_URL` | `apps/web/.env` | Where Next.js proxies `/api/*` locally. Defaults to `http://localhost:8080`. |

Secrets live only in the API and database environments. The browser never
receives them. Do not commit `.env` files.

### Database and migrations

The schema is in `packages/db/src/schemas/` (`reports` and `leads`). One
generated migration exists: `packages/db/drizzle/0000_flippant_moonstone.sql`.

```sh
pnpm --filter @repo/db db:generate   # create a migration after editing a schema
pnpm --filter @repo/db db:migrate    # apply migrations
pnpm --filter @repo/db db:push       # push the schema without a migration file
pnpm --filter @repo/db db:studio     # open Drizzle Studio
```

`@repo/db` is consumed from its built output (`packages/db/dist`), so run
`pnpm --filter @repo/db build` after changing anything in `packages/db/src`.

## Development commands

```sh
pnpm dev                                # turbo run dev (API on 8080 and web on 3000)
pnpm exec turbo run dev --filter=api    # API only (tsx watch)
pnpm exec turbo run dev --filter=web    # web only (next dev --port 3000)

pnpm lint                               # turbo run lint
pnpm check-types                        # turbo run check-types
pnpm --filter api test                  # API tests (node:test through tsx)
```

Note: `turbo run lint` and `turbo run check-types` run only in packages that
define those scripts. The API package has `check-types` but no `lint` script;
the web package has both (`pnpm --filter web lint`, `pnpm --filter web check-types`).

## Build and production commands

```sh
pnpm build                              # turbo run build (db, api, web)
pnpm --filter @repo/db build            # tsc -> packages/db/dist
pnpm --filter api build                 # tsc --rootDir src --outDir dist
pnpm --filter api start                 # node dist/index.js
pnpm --filter web build                 # next build
pnpm --filter web start                 # next start
```

## API overview

All JSON responses use the envelope `{ "success": boolean, "message": string, "data": ... }`.

| Method and path | Purpose | Main error statuses |
| --- | --- | --- |
| `GET /api/health` | Static health response. | none |
| `POST /api/reports/intake/extract` | Body `{ "text": string }`. Returns a workload object extracted by Groq. | 400 (empty or missing text), 502 (Groq returned invalid JSON or a schema mismatch), 503 (`GROQ_API_KEY` not set), 500 (other failures, for example a network error) |
| `POST /api/reports` | Body is a workload (JSON or URL-encoded). Validates, runs the engine, stores and returns the report row (including `id` and `publicId`). | 400 (schema or engine validation) |
| `GET /api/reports/models` | Returns the model catalogue (`MODEL_CATALOG`). | none |
| `GET /api/reports/:publicId` | Public projection: structured workloads, summary, breakdown, recommendations, assumptions, skipped optimizations and configuration warnings. | 400, 404 |
| `POST /api/leads` | Body `{ reportId (uuid), email, company?, role?, spendBand? }`. Stores the lead, then emails the public link. | 400 (validation or unknown fields), 404 (report not found), 500 (email failure; the lead is already stored) |

The public report projection never includes the report's internal UUID, the
`publicId`, lead data or any free text. Only the structured workload fields are
returned (see [ARCHITECTURE.md](./ARCHITECTURE.md#7-security-and-privacy)).

## Deployment

`vercel.json` at the repo root defines two Vercel services, `api`
(`apps/api`, Express) and `web` (`apps/web`, Next.js), with rewrites sending
`/api/(.*)` to `api` and everything else to `web`. Vercel forwards the original
path, so the Express routes (already mounted under `/api`) need no prefix
change. The `api` service builds `@repo/db` first (`pnpm --filter @repo/db build`).

Set `DATABASE_URL`, `GROQ_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and
`FRONTEND_URL` (the deployed site address) in the Vercel project settings.

Status: the configuration was written and type-checked, but **a successful
deployment has not been recorded in this repository**. Fill in the deployed URL
above once it exists. `vercel.json` has not been exercised with `vercel dev`.

## Continuous integration

`.github/workflows/ci.yml` runs on every push to `main` and on every pull
request (one job, Ubuntu, Node 24, pnpm version taken from `packageManager`):

| Step | Command |
| --- | --- |
| Install | `pnpm install --frozen-lockfile` |
| Build the database package (the API imports its `dist`) | `pnpm --filter @repo/db build` |
| Lint | `pnpm lint` (runs the packages that define a `lint` script: `web` and `@repo/ui`) |
| Type-check | `pnpm check-types` |
| Test | `pnpm --filter api test` (all 22 API tests) |
| Build | `pnpm build` |

Every command exists in the package scripts. The same sequence passed locally
on 2026-12-21; the workflow itself has not yet run on GitHub, so check the
Actions tab after the first push. See [TESTS.md](./TESTS.md) for what the tests
cover.

## Decisions

1. **Separate Express API instead of Next.js route handlers.** The cost engine,
   database access and email sending are isolated from the UI and can be tested
   without a browser. The price is a same-origin proxy (`next.config.js` rewrite
   locally, a top-level rewrite on Vercel) because the API has no CORS middleware.
2. **LLM only for intake; deterministic code for money.** Groq output is parsed
   with the same Zod schema that guards the form, and everything after that is
   plain TypeScript, so a report is reproducible from its inputs.
3. **Levers applied in a fixed order, with savings measured stage by stage.**
   Model downgrade, caching, batch, routing, then committed capacity. Each stage
   is priced on the cost left by the previous one, so the per-lever amounts sum
   to the total saving.
4. **Unverified prices are skipped, not guessed.** Every `batchMultiplier` in
   `pricing.ts` is `null`, so batch savings are reported as skipped. A missing
   cache-write price disables caching for that model. The report lists each
   skipped optimization.
5. **Reports are stored as snapshots in PostgreSQL JSONB.** The workload, the
   full engine result and the headline costs are saved together, so an old
   report does not change when prices or tiers change later. The trade-off is
   that results are not recomputed automatically.
6. **Public ID is a bcrypt hash of a random UUID.** It is unguessable, but it
   contains `$` and `/`, so every URL and API path must percent-encode it.

## Known limitations

- No rate limiting, server-side input-length limit or daily LLM spend cap
  exists in the API. The 4,000-character limit on the plain-English box is a
  browser-side check only.
- Extracted workloads are not shown for review before the report is generated;
  the web app goes straight from extraction to report creation. Form state does
  not persist across page reloads.
- A report holds one workload line, although the engine accepts several.
- Batch savings are always skipped (all `batchMultiplier` values are `null`),
  and routing is skipped because it can only choose from the same eligible list
  that the downgrade step already picked the cheapest model from.
- Caching is skipped for models without both cache-read and cache-write prices
  (the Google, Mistral, DeepSeek and Groq entries).
- `groq/llama-3.3-70b-versatile` and `groq/llama-3.1-8b-instant` are in the
  catalogue but have no pricing, so they can be neither selected nor
  recommended.
- No dynamic Open Graph image or Twitter card tags, and no special handling for
  high-savings (>$1,000/month) or low-savings (<$50/month) reports.
- There are no database-backed, HTTP-level, email-delivery, LLM-output or
  frontend automated tests. See [TESTS.md](./TESTS.md).
- `GET /api/public/reports/:publicId` (mentioned in early notes) is not
  registered. The public endpoint is `GET /api/reports/:publicId`.
- Prices, model IDs and tier placements are copied from configuration files and
  have not been independently re-verified. See
  [PRICING_SOURCES.md](./PRICING_SOURCES.md) and [MODEL_TIERS.md](./MODEL_TIERS.md).

## Documentation map

| File | Contents |
| --- | --- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design, data flow, engine methodology, security |
| [apps/api/src/utils/cost-engine/README.md](./apps/api/src/utils/cost-engine/README.md) | Engine calculation order and assumptions |
| [BUILD_LOG.md](./BUILD_LOG.md) | Day-by-day development log |
| [RETRO.md](./RETRO.md) | Retrospective |
| [TESTS.md](./TESTS.md) | Tests that exist, were run, and are missing |
| [PRICING_SOURCES.md](./PRICING_SOURCES.md) | Price catalogue as configured |
| [MODEL_TIERS.md](./MODEL_TIERS.md) | Quality tiers per task type |
| [PROMPTS.md](./PROMPTS.md) | The Groq extraction prompt and schema |
| [GTM.md](./GTM.md), [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md), [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) | Business documents |
| [LANDING_COPY.md](./LANDING_COPY.md), [METRICS.md](./METRICS.md) | Messaging and metrics |

## Assignment context

The original brief is "Web Development Intern Assignment, Round 1: LLM Cost
Optimizer" (Meterline is a fictional company created for the assignment). The PDF
is not kept in the working tree. The 20% committed-capacity discount
is an assumption stated by the brief, not a real commercial quote.
