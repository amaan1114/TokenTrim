# TokenTrim web app

Next.js 16 (App Router) front end for TokenTrim: landing page, workload input,
analysis progress, and the public report page.

## Run

The app talks to the Express API in `apps/api` through a same-origin `/api`
proxy, so the API must be running (default `http://localhost:8080`).

```sh
cp .env.example .env   # optional: set API_URL if the API is not on 8080
pnpm --filter web dev  # http://localhost:3000
```

Checks:

```sh
pnpm --filter web lint
pnpm --filter web check-types
pnpm --filter web build
```

## Routes

- `/`: landing page
- `/analyze`: structured form or plain-English description
- `/reports/[id]`: report for a `publicId`

## Structure

- `lib/`: API layer only. `axios.ts` (instance and response unwrapping),
  `api/reports.ts`, `api/leads.ts`, and `example-prompts.ts`.
- `hooks/`, `utils/`, `validations/`, `constants/`, `types/`: supporting code.
- `components/`: `analysis/`, `reports/`, `charts/`, `landing/`, `layout/`, `ui/`.

The report page renders only what `GET /api/reports/:publicId` returns.
Validation in `validations/` mirrors the API's Zod schemas. See the root
`ARCHITECTURE.md` for the full data flow.
