# Build Log

This log follows the assignment's required per-day format (`Hours worked`,
`Shipped today`, `Learned`, `Stuck on`, `Tomorrow`) and adds the objectives,
technical decisions and what was still incomplete at the end of each day. Dates
and file lists were checked against `git log`. Hours for Days 1 to 5 are the
figures recorded in the previous version of this log; Day 6's hours were not
recorded and are left for the author to fill in. Nothing here is estimated.

Commits per calendar day (from `git log`): Dec 16 (2), Dec 17 (1), Dec 18 (1),
Dec 19 (1), Dec 20 (2), Dec 21 (1). That is six distinct days.

## Day 1 — 2026-12-16
**Hours worked:** 3
**Shipped today:** Express/TypeScript API workspace (`apps/api`) with JSON and URL-encoded parsing, a `/api/health` response, `globalErrorHandler`, `HttpError` and `httpResponse` helpers. A new `@repo/db` workspace package with a Neon serverless client and Drizzle ORM/Drizzle Kit configuration. The first `reports` and `leads` schemas, including the `leads.report_id` foreign key to `reports.id`. Environment-variable scaffolding (`.env.example` files) and workspace scripts. Commits: `Initial commit from create-turbo`, `Initial Commit`.
**Learned:** The database client throws at import time if `DATABASE_URL` is missing, and `@repo/db` is consumed from its built output (`dist`), so it must be rebuilt after changing `src`. (Both are documented in the README.)
**Stuck on:** Nothing recorded.
**Tomorrow:** Workload and report APIs, validation, and natural-language extraction.

- **Objectives:** a runnable backend skeleton and a database package the API can import.
- **Technical decisions:** a separate Express API rather than Next.js route handlers, so the engine and persistence stay independent of the UI; Drizzle with Neon's HTTP driver; `jsonb` columns for the workload and result snapshots.
- **Incomplete at end of day:** the schemas were not used by any route, and no SQL migration file existed yet (the first generated migration, `0000_flippant_moonstone.sql`, appears in the Dec 20 commit).

## Day 2 — 2026-12-17
**Hours worked:** 3
**Shipped today:** Workload extraction (`POST /api/intake/extract` at the time; now `POST /api/reports/intake/extract`) that sends text to Groq with structured output and validates the reply with the workload Zod schema. A report-creation controller with Zod validation for JSON and URL-encoded bodies (numeric strings are converted). Report service and repository wiring: a bcrypt-hashed random UUID becomes the `publicId`, the optimizer result is persisted with the workload. The initial model catalogue (`config/models.ts`). `GET /reports/:id` and `GET /models` were registered but their controllers were still pending. Commit: `feat: implement report extraction and creation`. API type checks and build passed; no tests existed yet.
**Learned:** The extraction code requests Groq's strict `json_schema` response format. It builds that schema from `workloadSchema.toJSONSchema()` (all fields required, `additionalProperties: false`) and still re-validates the reply with Zod, because the schema alone does not enforce numeric ranges such as shares between 0 and 1. (The reason for each choice was not recorded at the time.)
**Stuck on:** The cost optimization function was a stub that returned nothing, so `POST /api/reports` returned HTTP 501 before inserting a row. The full report flow could not be tested.
**Tomorrow:** Implement report retrieval and the models endpoint, build the deterministic cost engine, integrate it into report creation, and test the create/retrieve flow.

- **Objectives:** accept a workload (form or text), validate it, and have a place to store reports.
- **Technical decisions:** the LLM may only produce a structured workload; the same Zod schema guards form input and LLM output. The public ID is created only after optimization succeeds.
- **Incomplete at end of day:** no cost engine, no retrieval endpoint, no end-to-end test.

## Day 3 — 2026-12-18
**Hours worked:** 4
**Shipped today:** The synchronous, modular cost engine in `apps/api/src/utils/cost-engine/` (current cost, model downgrade, caching, batch, routing, committed capacity), the pricing table (`config/pricing.ts`) and the model-tier table (`config/model-tiers.ts`), and integration into report creation with monthly and annual savings, savings percentage, per-workload recommendations with up to three alternatives, assumptions, skipped-optimization reasons and configuration warnings. 18 unit tests in `test/cost-engine.test.mjs`. Commit: `feat(cost-engine): implement LLM cost optimization engine`. API type check, build and tests passed at the time.
**Learned:** Because routing may only pick from the same quality-eligible list that the downgrade step already took the cheapest model from, routing can never find a cheaper model, so it is always skipped. The engine reports the skip instead of loosening the quality rule.
**Stuck on:** Routing cannot produce an active recommendation with the shared candidate list. Batch pricing was unverified, so every `batchMultiplier` is `null` and batch savings are skipped. A live database-backed report flow was not tested.
**Tomorrow:** Resolve the routing candidate policy and the catalogue/pricing mismatches, then build report retrieval, lead/email flows and the frontend.

- **Objectives:** a deterministic engine that does not double-count savings.
- **Technical decisions:** levers are applied in a fixed order (downgrade, caching, batch, routing, committed capacity) and each stage is priced on what the previous stage left; unverified prices are skipped rather than guessed; the 20% Meterline discount is applied once to the remainder and labelled an assumption; caching assumes one short-lived write per workload per month; DeepSeek's peak/off-peak prices are recorded but unused because workloads have no timing field; money is rounded to six decimals and the breakdown is reconciled with the total.
- **Incomplete at end of day:** routing and batch inactive; catalogue and pricing IDs did not match for some models.

## Day 4 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Public report retrieval at `GET /api/reports/:publicId` (repository selects only calculation columns; the service builds an allowlisted response without internal IDs, stored workload input or lead data). `POST /api/leads` with Zod validation (`reportId` and `email` required; `company`, `role`, `spendBand` optional; unknown fields rejected). Resend email delivery of the report link after the lead is stored (credentials read from `RESEND_API_KEY`, `RESEND_FROM_EMAIL`; link built from `FRONTEND_URL`). Lead-schema and link-builder unit tests (22 tests in total at that point). Commit: `docs: document public reports and lead capture` (the commit message understates the code it contains).
**Learned:** `GET /api/reports/:publicId` cannot return the report's UUID without exposing an internal identifier, yet `POST /api/leads` needs it. This shaped the Day 5 decision to remember the UUID in the creator's browser.
**Stuck on:** Nothing recorded. Delivery through the real Resend service was not exercised in this log.
**Tomorrow:** Start the frontend: workload input (manual and natural language), report generation experience, results dashboard, lead capture UI and API integration.

- **Objectives:** finish the backend: public reports, lead storage, email.
- **Technical decisions:** store the lead before sending the email, so a mail failure never loses the lead; keep the public projection an allowlist.
- **Incomplete at end of day:** no database-backed or HTTP-level tests; the email path was untested against Resend.

## Day 5 — 2026-12-20
**Hours worked:** 3
**Shipped today:** The Next.js frontend (landing page, `/analyze` with a structured form and a plain-English box, an analysis progress screen, the report page with summary, savings waterfall and per-lever bars, model recommendations with alternatives, notes and assumptions, a lead form), the axios API layer with a same-origin `/api` proxy (`next.config.js` rewrite), and the first generated Drizzle migration. `config/pricing.ts` was also edited in this commit: two Mistral model IDs were renamed (`mistral-small-4` to `mistral-small-2603`, `ministral-3-8b` to `ministral-8b-2512`) so that they match the catalogue. Commits: `Feat:Frontend done and frontend backend connection done`, `doc:md Files update`. The previous log records an end-to-end manual test from workload input to report.
**Learned:** Because the API has no CORS middleware, same-origin proxying is simpler than adding CORS. The `publicId` is a bcrypt hash containing `$` and `/`, so every URL and API path must percent-encode it.
**Stuck on:** Some model-recommendation cost displays looked inconsistent (alternatives are priced at standard rates, while the recommended cost includes the committed-capacity discount), and recommendation explanations and quality notes needed work. More scenario testing was needed.
**Tomorrow:** Validate results across several workloads, review calculations and recommendation consistency, test edge cases and error handling, and prepare final testing.

- **Objectives:** a complete visitor journey from landing page to report.
- **Technical decisions:** the UUID needed for lead capture is kept in `localStorage` when a report is created, so the form only appears in the creator's browser; client validation mirrors the API's Zod schemas.
- **Incomplete at end of day:** no frontend tests; no review step for extracted values; form state not persisted.

## Day 6 — 2026-12-21
**Hours worked:** 3
**Shipped today:** Commit `fix:Bug Fixes and UI/UX update` and follow-up work in the working tree. Changes verifiable in the repository: a read-only public report page `/shared/[id]` and an emailed link that points to it (so the emailed link and the creator's link differ; the lead form never appears on the shared page); a restyled HTML email; an "About this report" section backed by the structured workload now returned by `GET /api/reports/:publicId`; short descriptions under each savings lever; removal of the copy-link and export buttons; the skipped-optimization notes no longer carry a "Workload 1:" prefix; backend calls rewritten with `async`/`await` and `try`/`catch`; the cost-engine assumptions now list the supported models; a root `vercel.json` (Vercel Services with `api` and `web`) and an Express default export in `app.ts`; a GitHub Actions CI workflow (later removed, see below), and the documentation set (this file and the other root Markdown files).
**Learned:** Re-running the existing tests during documentation showed that two cost-engine tests failed because they still asserted the old Mistral ID mismatches that Day 5 fixed. The configuration changed and the tests were not updated; they were rewritten to inject their own pricing tables, and all 22 tests now pass.
**Stuck on:** The CI workflow never ran: GitHub refused to start the job because the account is locked by a billing issue, so the workflow was removed; there is no recorded deployment and no screenshots or demo video in the repository. A successful Vercel deployment and `vercel dev` run were not performed or recorded. The three customer interviews, benchmark and pricing citations, and abuse protection are not done.
**Tomorrow:** Not applicable (final day). Outstanding work is listed in `RETRO.md` and `TESTS.md`.

- **Objectives:** final fixes, make the shared link safe to hand out, prepare deployment, and write documentation.
- **Technical decisions:** a separate `/shared/[id]` route reuses `ReportView` with a `shared` flag rather than a second API endpoint; the emailed URL is built from the origin of `FRONTEND_URL` so either `https://host` or `https://host/reports` works.
- **Incomplete at end of day:** see "Stuck on" above. `vercel.json` and the documentation were uncommitted at the time of writing.
