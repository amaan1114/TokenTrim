# Architecture

This document describes TokenTrim as implemented in the repository. Where the
assignment brief asks for something the code does not do, the gap is stated
explicitly (see [Known gaps](#known-gaps-against-the-brief)).

## 1. System overview

```mermaid
flowchart LR
  user["Visitor's browser"]

  subgraph vercel["Single domain (Vercel Services config in vercel.json)"]
    web["web service<br/>apps/web (Next.js 16)"]
    api["api service<br/>apps/api (Express 5)"]
  end

  subgraph apiInternals["Inside apps/api"]
    routes["Routers + controllers<br/>(Zod validation)"]
    services["Services<br/>report / leads"]
    engine["Cost engine<br/>pure, synchronous"]
    cfg["Config: MODEL_CATALOG,<br/>MODEL_PRICING, MODEL_TIERS"]
    repos["Repositories<br/>(Drizzle)"]
  end

  db[("Neon PostgreSQL<br/>reports, leads")]
  groq["Groq<br/>structured JSON output"]
  resend["Resend<br/>transactional email"]

  user -->|"pages"| web
  user -->|"/api/*"| api
  web -. "local dev: next.config.js rewrite to API_URL" .-> api
  api --> routes --> services
  services --> engine
  engine --> cfg
  services --> repos --> db
  services -->|"intake only"| groq
  services -->|"after lead stored"| resend
```

- **Frontend (`apps/web`)** renders the landing page, the input flows, the
  progress screen and the report pages. It holds no secrets and never calls
  Groq, Resend or the database.
- **Backend (`apps/api`)** validates input, runs the cost engine, persists
  reports and leads, calls Groq for intake and Resend for email.
- **Database package (`packages/db`)** owns the Drizzle schema, the Neon HTTP
  client and the SQL migration.

### Why this stack

| Choice | Reason |
| --- | --- |
| Next.js (React, App Router, TypeScript) | The brief allows React/Next.js and prefers TypeScript. App Router gives routing and static landing pages, and the report pages are server-rendered on demand (`ƒ` routes in `next build`). The report UI is mostly client components that fetch from the API. |
| Express 5 as a separate API | Keeps the engine, persistence and third-party calls out of the UI project, so they can be tested without a browser and deployed as their own service. Cost: an `/api` proxy, since the API has no CORS middleware. |
| Zod everywhere | One schema language for the form, the Groq output, the workload body and the lead body. `workloadSchema` is the single definition of a valid workload. |
| Drizzle + Neon | Typed SQL with a serverless HTTP driver that works from serverless functions. JSONB columns hold the workload and result snapshot. |
| Turborepo + pnpm | One repo with shared TypeScript/ESLint config and a single `build`/`check-types` entry point. |
| TypeScript 7 | Strong typing across the engine, API and web app. Plain JavaScript is used only in the test files (`*.test.mjs`) and a few config files. |

## 2. Request lifecycle (API)

1. The Express app (`apps/api/src/app.ts`) parses JSON and URL-encoded bodies.
2. A router (`/api/reports` or `/api/leads`) hands the request to a controller.
3. The controller checks the body shape and validates it with Zod. Invalid
   input becomes an `HttpError(400, ...)`.
4. The service orchestrates: engine, repository, Groq or Resend.
5. `httpResponse()` returns `{ success: true, message, data }` with status 200
   and logs the response.
6. Any thrown error reaches `globalErrorHandler`, which logs it and returns
   `{ success: false, message, data: null }`. `HttpError` keeps its status and
   message; any other error becomes `500 Internal server error`.

Note that successful creation also returns 200 (not 201).

## 3. Database design

```mermaid
erDiagram
  reports ||--o{ leads : "leads.report_id -> reports.id"
  reports {
    uuid id PK "gen_random_uuid()"
    varchar public_id UK "bcrypt hash, used in URLs"
    varchar status "default 'pending' (never updated)"
    varchar input_mode "always written as 'form'"
    jsonb workloads "array with the submitted workload"
    jsonb results "full engine result (nullable)"
    jsonb assumptions "copy of result.assumptions"
    numeric current_monthly_cost
    numeric optimized_monthly_cost
    numeric monthly_savings
    numeric annual_savings
    timestamp created_at
    timestamp updated_at
  }
  leads {
    uuid id PK
    uuid report_id FK "NOT NULL"
    varchar email "NOT NULL"
    varchar company
    varchar role
    varchar spend_band
    timestamp created_at
  }
```

Schemas: `packages/db/src/schemas/report.schema.ts` and `leads.schema.ts`.
Migration: `packages/db/drizzle/0000_flippant_moonstone.sql`.

Observations that matter when reading the data:

- `status` is declared with default `'pending'` and is never updated.
- `input_mode` is always written as `'form'`, even for plain-English intake,
  because the plain-English text is converted to a workload on the client side
  of the flow before `POST /api/reports` is called. The API does not know which
  input mode was used.
- `status` and `input_mode` are plain `varchar` columns with no check constraint.
- The foreign key uses `ON DELETE no action`.
- The original plain-English text is **never stored**. Only the structured
  workload is.

## 4. Flows

### 4.1 Workload intake (form)

The form (`apps/web/components/analysis/workload-form.tsx`) loads providers and
models from `GET /api/reports/models`, validates with `workloadFormSchema`
(percentages in the UI, shares of 0 to 1 on the wire) and hands a `Workload` to
`AnalysisLoader`, which calls `POST /api/reports`.

### 4.2 Natural-language extraction

```mermaid
sequenceDiagram
  actor U as Visitor
  participant W as Web (nl-input, AnalysisLoader)
  participant A as API (POST /api/reports/intake/extract)
  participant G as Groq
  participant R as API (POST /api/reports)

  U->>W: describes workload (max 4,000 chars, UI check)
  W->>A: { text }
  A->>A: reject empty / non-string text (400)
  A->>G: system prompt + text, strict json_schema, temperature 0, max 512 output tokens
  G-->>A: JSON
  A->>A: JSON.parse, then workloadSchema.safeParse
  alt invalid JSON or schema mismatch
    A-->>W: 502 with message
  else valid
    A-->>W: workload
    W->>R: POST workload (no review step)
    R-->>W: report row (id, publicId)
    W->>W: navigate to /reports/<publicId>
  end
```

The full prompt is in [PROMPTS.md](./PROMPTS.md). Failure behaviour: the
progress screen shows the API's message with "Try again" and "Edit input"
buttons. "Edit input" returns to the input screen, where the structured form is
still available, so the tool works with the AI unavailable. There is no
automatic fallback and no review/edit step for the extracted values.

### 4.3 Report generation

`createReportController` converts numeric strings to numbers (so URL-encoded
bodies work), validates with `workloadSchema`, then `createReportService`:

1. runs `optimizeWorkloads([workload])` (engine validation errors become 400);
2. generates `publicId = bcrypt.hash(randomUUID(), 10)`;
3. inserts the workload, result and headline numbers into `reports`.

The public ID is created only after the engine succeeds, so failed calculations
leave no row.

### 4.4 Lead capture and email

`POST /api/leads` validates `{ reportId (uuid), email, company?, role?, spendBand? }`
with `createLeadSchema` (`.strict()`, so unknown fields such as `name` are
rejected). `createLeadRepo` looks up the report's `publicId`, inserts the lead
and returns both. `shareReportByEmail` then sends an HTML and plain-text email
through Resend with a link to `<origin of FRONTEND_URL>/shared/<publicId>`.

The lead is stored before the email is attempted. If Resend is not configured or
returns an error, the request fails with a generic 500 but the lead row remains.
The web app shows the server message and lets the user retry, which can create a
duplicate lead row for the same report (there is no uniqueness constraint).

### 4.5 Public report sharing

```mermaid
flowchart TD
  create["POST /api/reports"] --> id["publicId + id returned"]
  id --> creator["/reports/&lt;publicId&gt;<br/>creator link"]
  id --> ls["id (UUID) kept in localStorage<br/>by report-ids.ts"]
  ls --> form["Lead form shown only where the UUID is remembered"]
  form --> lead["POST /api/leads"]
  lead --> mail["Email with /shared/&lt;publicId&gt;"]
  mail --> shared["/shared/&lt;publicId&gt;<br/>read-only, never shows the lead form"]
  creator --> get["GET /api/reports/:publicId"]
  shared --> get
```

Both pages call the same endpoint and render the same report; `ReportView`
takes a `shared` prop that suppresses the lead form. The two URLs contain the
same `publicId`, so the "different link" is a different view, not a different
secret.

## 5. Cost optimization engine

Location: `apps/api/src/utils/cost-engine/`. Entry point:
`optimizeWorkloads(workloads, options?)` in `index.ts`. It is synchronous,
pure and has no dependency on Express, Drizzle or the network. Inputs besides the
workloads are the catalogue, the pricing table and the tier table
(`options.catalog`, `options.pricing`, `options.modelTiers` override the defaults,
which is how the tests inject small fixtures).

### 5.1 Module map

| File | Responsibility |
| --- | --- |
| `calculate-current-cost.ts` | Monthly tokens and cost at a model's standard (or long-context) rates |
| `optimize-model.ts` | Catalogue and pricing lookup, pricing validation, candidate ranking, downgrade choice |
| `calculate-caching.ts` | Cache-read and cache-write savings on the selected model |
| `calculate-batch.ts` | Batch savings on the eligible, uncached share |
| `calculate-routing.ts` | Weighted two-model cost for a routed share of requests |
| `index.ts` | Validation, stage ordering, committed-capacity discount, aggregation, rounding, recommendations, assumptions, configuration warnings |
| `types.ts` | Input/output types and `CostEngineValidationError` |
| `costOptimisation.ts` | Convenience wrapper that accepts one workload or an array |

### 5.2 Order of operations (per workload)

```mermaid
flowchart TD
  v["Validate workload<br/>(integers >= 0, shares in 0..1, token volume safe)"] --> c0
  c0["1. Baseline<br/>current model, standard rates<br/>currentCost"] --> sel
  sel["2. Model downgrade<br/>cheapest priced candidate in MODEL_TIERS[task][quality]<br/>excluding the current model<br/>selected = candidate if cheaper, else current"] --> cache
  cache["3. Prompt caching<br/>priced with the SELECTED model's cache rates"] --> batch
  batch["4. Batch<br/>only on SELECTED model, only on uncached input + output"] --> route
  route["5. Routing<br/>30% of requests to a cheaper priced candidate,<br/>applied to the post-batch cost"] --> cc
  cc["6. Committed capacity<br/>20% off whatever spend remains"] --> out
  out["optimizedCost = min(currentCost, remaining)"]
```

Why this order:

1. **Baseline first**, because every saving is measured against it.
2. **Downgrade before caching and batch**, because the brief's rule is that
   caching savings on a model you have just replaced are not real. Caching and
   batch are therefore priced with the *selected* model's rates, not the
   current model's.
3. **Caching before batch**, so batch can exclude the input already discounted
   by caching.
4. **Routing after those**, because routed traffic is priced at standard rates
   and receives no further caching or batch discount.
5. **Committed capacity last**, because it is a flat percentage of whatever is
   left. Applying it earlier would let other levers act on an already-discounted
   figure.

### 5.3 Formulas

All prices are USD per 1,000,000 tokens.

```text
monthlyInputTokens  = requestsPerMonth * avgInputTokens
monthlyOutputTokens = requestsPerMonth * avgOutputTokens
cost(model)         = monthlyInputTokens/1e6 * inputRate + monthlyOutputTokens/1e6 * outputRate
```

`inputRate`/`outputRate` switch to the model's `longContext` rates only when
`avgInputTokens > longContext.threshold` (only `claude-haiku-5-5` defines one,
at 100,000 tokens). `scheduled` (peak/off-peak) prices exist for DeepSeek but
are **not used**, because the workload has no timing information.

**Downgrade.** Candidates are the IDs in `MODEL_TIERS[taskType][qualityRequirement]`
that exist in the catalogue, have valid pricing and are not the current model.
They are sorted by monthly cost (ties by provider, then model ID). The cheapest
is selected only if it costs strictly less than the current model.
`downgradeSavings = currentCost - selectedCost`.

**Caching** (selected model's pricing):

```text
eligibleTokens = monthlyInputTokens * cacheablePrefixShare
writeTokens    = min(eligibleTokens, avgInputTokens * cacheablePrefixShare)   // one prefix, written once a month
readTokens     = eligibleTokens - writeTokens
baselineCost   = eligibleTokens/1e6 * inputRate
cacheCost      = writeTokens/1e6 * cacheWriteRate + readTokens/1e6 * cachedInputRate
cachingSavings = baselineCost - cacheCost          (skipped unless > 0)
```

This assumes a single short-lived cache write per workload per month; the
workload form has no field for cache lifetime or the number of distinct
prefixes. Caching is skipped when the selected model lacks either a read or a
write price.

**Batch** (selected model, `batchMultiplier` m between 0 and 1):

```text
uncachedInputCost = inputCost - (cache applied ? cachingBaselineCost : 0)
batchSavings      = (uncachedInputCost + outputCost) * batchEligibleShare * (1 - m)
```

`batchMultiplier` is `null` for every model in the shipped configuration, so
batch is always skipped with "No verified batch pricing is configured for this
model." The formula is exercised only in tests that inject a multiplier.

**Routing.**

```text
weighted       = afterBatch * (1 - share) + routeModelMonthlyCost * share      // share defaults to 0.30
routingSavings = afterBatch - weighted                                         // 0 unless positive
```

The routing model is the cheapest candidate that costs less than the *selected*
model. See the limitation below.

**Committed capacity.** `committedCapacitySavings = afterRouting * 0.20`, then
`optimizedCost = min(currentCost, max(0, afterRouting - committedCapacitySavings))`.
The 20% is the brief's assumption, not a verified quote, and is applied to all
remaining spend.

**Aggregation.** Workload results are summed. `monthlySavings = current - optimized`
(floored at 0), `annualSavings = monthly * 12`, and
`savingsPercentage = savings / current * 100` (0 when current is 0). Money is
rounded to six decimals.

### 5.4 How double-counting is prevented

- Each stage is priced on what the previous stage left, never on the original
  bill: caching and batch use the selected model's rates, batch excludes the
  input already covered by caching, routing is applied to the post-batch cost
  and the committed discount to what remains.
- The per-lever amounts in `breakdown` are those stage deltas, so
  `downgrade + caching + batch + routing + committed = currentCost - optimizedCost`.
  `index.ts` verifies this after rounding and, if rounding left a residue, adds
  it to the largest category. The test "keeps total savings equal to the sum of
  sequential savings stages" covers this.
- Optimized cost is capped at current cost, and savings can never be negative
  or exceed the original bill.

### 5.5 Worked examples (produced by running the engine)

Example A, downgrade only (caching, batch and routing are skipped because the
selected model has no cache-write price and no batch price):

| Input | Value |
| --- | --- |
| Current | `openai/gpt-6.3-astra`, 500,000 requests, 1,500 input and 400 output tokens, `chat`, `good_enough`, 60% cacheable, 20% batch |
| Baseline | 750M input tokens x $8 = $6,000; 200M output x $40 = $8,000; **$14,000** |
| Candidates | `deepseek-v4-pro` $891, `mistral-large-4-0` $945, `gpt-6.2-sol` $3,500, `claude-sonnet-5-5` $3,500 |
| Downgrade | Selected `deepseek-v4-pro`; saving $14,000 - $891 = **$13,109** |
| Committed capacity | 20% of $891 = **$178.20** |
| Result | Optimized **$712.80**; monthly saving **$13,287.20**; annual **$159,446.40**; 94.91% |

Example B, caching active:

| Input | Value |
| --- | --- |
| Current | `anthropic/claude-sonnet-5-5`, 2,000,000 requests, 3,000 input and 250 output tokens, `classification_extraction`, `cheapest_that_works`, 30% cacheable, 80% batch |
| Baseline | 6B input x $2/M = $12,000; 500M output x $10/M = $5,000; **$17,000** |
| Downgrade | Selected `claude-haiku-5-5` ($850); saving **$16,150** |
| Caching | eligible 1.8B tokens; baseline $180; write 900 tokens x $0.125/M + read 1,799,999,100 x $0.01/M = $18.0001; saving **$161.9999** |
| Batch / routing | Skipped (no batch multiplier; no cheaper candidate left) |
| Committed capacity | 20% of ($850 - $161.9999) = **$137.60** |
| Result | Optimized **$550.40**; monthly saving **$16,449.60** (16,150 + 161.9999 + 137.60) |

### 5.6 Behaviour worth knowing

- **Routing never activates with the shipped tiers.** Routing needs a candidate
  cheaper than the already-selected model, but the selected model is the
  cheapest candidate in the same list (or the current model when nothing is
  cheaper). The skip reason is reported on every report. Making routing work
  needs a separate notion of which models are acceptable for "easy" requests.
- **`alternatives` use standard-rate monthly cost** for each candidate (top
  three by cost), while `recommended.monthlyCost` is the fully optimized figure
  including the committed discount. The two numbers are not directly comparable.
- `recommended.qualityTier` is the catalogue tier (`flagship`, `mid`, `small`),
  not the quality requirement. A `good_enough` request can therefore recommend a
  model whose catalogue tier is `flagship` (for example `deepseek-v4-pro`).
- Configuration problems are surfaced in `configurationWarnings` instead of being
  hidden. At the time of writing the only warnings are the two Groq Llama models
  that have no pricing entry.

## 6. Error handling and validation

| Layer | Validation | Failure |
| --- | --- | --- |
| Web form | `workloadFormSchema`, `leadFormSchema`, `nlPromptSchema` (UI guard, max 4,000 chars) | Inline field errors |
| Controllers | Body is an object; `workloadSchema` / `createLeadSchema`; non-empty `text` | 400 with `path: message; ...` |
| Groq extraction | JSON parse, then `workloadSchema.safeParse` | 502 |
| Engine | Integers >= 0, shares in 0..1, supported provider/model, pricing present and valid, candidates configured | `CostEngineValidationError` becomes 400 |
| Lookups | Unknown `publicId` or `reportId` | 404 |
| Everything else | Not an `HttpError` | 500 `Internal server error`, logged server-side |

The web client's axios interceptor turns failures into `Error(message)` with the
HTTP `status`; the report page maps 404 to a "Report not found" state.

Engine validation is stricter than the API schema in one place: the engine
accepts zero requests, but `workloadSchema` requires `requestsPerMonth > 0`.

## 7. Security and privacy

- **Secrets** (`GROQ_API_KEY`, `RESEND_API_KEY`, `DATABASE_URL`) are read only on
  the API side. `.env` files are git-ignored; only `.env.example` files are
  committed.
- **Public projection.** `getPublicReportRepo` selects only `workloads`,
  `results` and the four cost columns. `getPublicReportService` rebuilds the
  response from an allowlist and parses each workload with `workloadSchema`,
  which drops unknown keys. The response omits the report `id`, the `publicId`,
  lead data (email, company, role, spend band) and all free text.
- **No company names.** A plain-English description is sent to Groq and only the
  extracted structured fields are stored. A company name written in that text is
  not saved and is not shown. (A name typed into the model field of the form
  would be stored and shown: it is not filtered.)
- **Unauthenticated access.** Anyone with a `publicId` can read the report. The
  ID is a bcrypt hash of a random UUID (hard to guess), but it is not
  revocable.
- **Third parties.** Plain-English text goes to Groq; the email address and link
  go to Resend. Their retention policies were not reviewed for this project.
- **Gaps.** The API has no rate limiting, no server-side maximum length for the
  extraction text beyond Express's default JSON body limit, no daily spend cap on
  the Groq key, no CAPTCHA, and no HTTP security headers middleware (`helmet` is
  not used, although it appears in `apps/api/package.json` dependencies and
  `cors` too; neither is imported). The lead form can be submitted repeatedly.

## 8. Keeping LLM cost and latency bounded

What exists today:

- The LLM is called at one endpoint only, once per extraction, with
  `temperature: 0` and `max_completion_tokens: 512`.
- The default model is a small one (`openai/gpt-oss-20b`).
- The browser limits the description to 4,000 characters.
- Reports, recommendations and prices involve no LLM call, so viewing a report
  or re-running the engine costs nothing in tokens.

What does not exist (and the brief requires): per-IP rate limiting, a
server-side input length limit, a hard daily spend cap, and a defined behaviour
when the cap is hit. See [Scaling](#9-what-would-change-for-10000-reports-a-day).

Rough bound for the Groq call, using the configured price of
`openai/gpt-oss-20b` ($0.17 per million input tokens, $0.36 per million output
tokens, from `pricing.ts`): with an assumed upper bound of about 1,500 input
tokens (schema prompt plus a 4,000-character description) and 512 output
tokens, one call costs roughly `1500/1e6*0.17 + 512/1e6*0.36 = $0.00044`. The
token counts are estimates, not measurements.

## 9. What would change for 10,000 reports a day

10,000 reports a day is about 0.12 reports per second on average, so raw
throughput is not the problem; abuse control, cost and data growth are.

1. **Protect the LLM endpoint first.** Add per-IP and global rate limits (for
   example a Redis or Upstash token bucket), a server-side `text` length cap,
   and a daily spend counter that returns a clear "intake paused, use the form"
   response when exceeded.
2. **Cache and de-duplicate.** The engine is deterministic: cache
   `POST /api/reports` results keyed by the normalised workload, and cache
   `GET /api/reports/models` and public reports at the CDN.
3. **Database.** Add an index on `leads.report_id`, a unique or upsert rule per
   (report, email), and a retention policy. `reports.workloads` and `results`
   are JSONB snapshots, so row size is small, but report rows accumulate
   forever. Move to Neon's pooled connection endpoint for burst traffic.
4. **Email.** Move sending to a queue with retries and a delivery-status table,
   so a Resend failure does not return a 500 after the lead is stored.
5. **Observability.** Structured logs, request IDs, error-rate and latency
   dashboards (see [METRICS.md](./METRICS.md)).
6. **Pricing data.** Replace the in-code tables with versioned data and a
   verification job, and store which price version produced each report.
7. **Share links.** Generate a short random token per report (and store it) so
   links are shorter, URL-safe and revocable.

## Known gaps against the brief

| Brief item | State |
| --- | --- |
| Six providers with flagship/mid/small models | Six providers in the catalogue. DeepSeek has two models (no mid) and `groq` has four, two without pricing. |
| Multiple workload lines | Engine supports it; the form and API submit one line. |
| Form state persists across reloads | Not implemented. |
| Review extracted fields before calculation, mark inferred values | Not implemented. |
| AI fallback to manual form | Partial: an error screen with "Edit input" returns to the form. |
| Rate limiting, max input length, daily spend cap | Not implemented. |
| Top three options per line, lever chart | Implemented (alternatives, waterfall and lever bars). |
| Over $1,000/month Meterline CTA; under $50/month honest message and price-alert signup | Not implemented. |
| Dynamic Open Graph image and Twitter card tags | Not implemented. |
| Lighthouse targets, accessibility | Not measured in this repository. |
| `.github/workflows/ci.yml` | Present (lint, type-check, tests, build); not yet run on GitHub. |
