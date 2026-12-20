# Build Log

## Day 1 — 2026-12-16

- **Actual hours worked:** 3
- **Shipped work completed today:**
  - Set up the Express/TypeScript API workspace, including JSON parsing, a
    health response, and global error handling.
  - Added the `@repo/db` workspace package with a Neon serverless client and
    Drizzle ORM configuration.
  - Defined the initial `reports` and `leads` schemas, including the
    `leads.report_id` foreign key to `reports.id`.
  - Added environment-variable scaffolding and workspace scripts.
  - The schemas are not yet used by API routes, and no SQL migration files are
    currently present.
- **Actual blockers, if any:** None
- **Tomorrow's plan:**
  - Build workload APIs.
  - Start the deterministic cost engine.

## Day 2 — 2026-12-17

- **Actual hours worked:** 3
- **Shipped work completed today:**
  - Implemented `POST /api/intake/extract` to accept workload text, request
    structured JSON from Groq, and validate the response with the workload
    Zod schema.
  - Implemented the report creation controller with Zod validation for JSON
    and URL-encoded form bodies, including normalization of numeric form
    values.
  - Added report service/repository wiring: the service hashes a random UUID
    for `publicId`, calls the cost optimization engine, and passes its result
    and the workload to the Drizzle repository.
  - Added the repository insert mapping for the `reports` table and the
    optimizer result type.
  - Registered `GET /api/reports/:id` and `GET /api/models`; their controller
    implementations remain pending.
  - API and database type checks and the API build completed successfully.
    No automated tests are currently defined in the API package.
- **Actual blockers, if any:** The cost optimization engine is still a stub
  and returns no result. Report creation therefore returns HTTP 501 before
  inserting a database record; the complete report flow has not been tested.
- **Tomorrow's plan:**
  - Implement `GET /reports/:id`.
  - Implement `GET /models`.
  - Build the deterministic cost optimization engine.
  - Integrate cost calculations into report creation.
  - Test the complete report creation and retrieval flow.

## Day 3 — 2026-12-18

- **Actual hours worked:** 4
- **Shipped work completed today:**
  - Implemented the synchronous, modular TypeScript cost engine. It calculates
    monthly input/output token costs from the configured USD-per-million
    prices, and chooses the cheapest priced replacement from the workload's
    task and quality candidate list. Missing candidate prices are skipped and
    reported; missing pricing for the selected model is a validation error.
  - Added prompt-cache savings calculations when both cache-read and
    cache-write rates exist. The estimate assumes one short-retention write per
    workload per month and charges the remaining eligible prefix tokens as
    reads.
  - Added batch calculations for the configured eligible share, excluding
    cached input from batch-eligible input spend. Current pricing configuration
    has `batchMultiplier: null` for all models, so batch savings are reported
    as skipped unless verified pricing is later added.
  - Added a configurable 30% weighted-routing calculation. With the current
    shared quality candidate set, downgrade selection leaves no cheaper
    eligible routing model, so the engine reports routing as skipped rather
    than relaxing the quality requirement.
  - Applied the assumed 20% Meterline committed-capacity discount once to
    post-optimization spend. This is an assignment assumption, not a verified
    commercial quote; all remaining modeled spend is assumed eligible.
  - Integrated the ordered optimization stages into report creation and added
    monthly/annual savings, savings percentage, per-workload recommendations,
    top alternatives, assumptions, skipped-optimization reasons, and
    configuration warnings to the result.
  - Added 18 cost-engine unit tests. API type checking, build, and the test
    suite passed.
- **Actual blockers, if any:** Routing cannot produce an active recommendation
  under the current shared candidate-list rules. Batch pricing is unverified
  and absent, and a live database-backed report flow was not tested.
- **Tomorrow's plan:**
  - Resolve the quality-eligible routing candidate policy and catalog/pricing
    mismatches.
  - Implement report retrieval, lead/email flows, and the TokenTrim frontend.

## Day 4 — 2026-12-19

- **Actual hours worked:** 3
- **Shipped work completed today:**
  - Added public report retrieval at `GET /api/reports/:publicId`. The
    repository looks up the report by its unique public ID and selects only
    calculation fields; the service builds an explicit response projection
    without internal database IDs, stored workload input, or lead/contact
    data.
  - Implemented `POST /api/leads` with Zod validation. `reportId` and `email`
    are required; `company`, `role`, and `spendBand` are optional. The
    repository associates the lead with its report and persists it through
    Drizzle.
  - Added Resend report-link email delivery after successful lead persistence.
    The service resolves the report's public ID and sends a link built from
    `FRONTEND_URL`. Credentials and sender configuration are read from
    `RESEND_API_KEY` and `RESEND_FROM_EMAIL`, not embedded in source.
  - Added lead-schema and share-URL unit coverage. The API test command
    completed with 22 passing tests; API typecheck and build also passed.
- **Actual blockers, if any:** None
- **Tomorrow's plan:**
  - Day 5 — December 20, 2026: begin frontend development separately with
    Claude.
  - Build a responsive workload input interface for manual and
    natural-language workload entry.
  - Develop the report generation experience and cost-comparison results
    dashboard with savings breakdowns and visualizations.
  - Add lead capture and public report-sharing UI, integrate the API, and test
    the end-to-end experience.


## Day 5 — 2026-12-20

- **Actual hours worked:** 3

- **Shipped work completed today:**
- Completed the TokenTrim frontend implementation.
- Built the landing page and workload analysis interface.
- Implemented both structured form and natural-language workload input.
- Developed the analysis loading experience.
- Built the optimization report interface with model recommendations, cost comparisons, savings estimates and visualizations.
- Connected the frontend with the existing backend APIs.
- Integrated the complete workload submission and report generation flow.
- Successfully tested the application end to end, from workload input to optimization report.

- **Actual blockers, if any:**
- Identified some inconsistencies in model recommendation cost displays that need further validation.
- Recommendation explanations and quality considerations can be improved.
- Further testing is required across different workload scenarios.

- **Tomorrow's plan:**
- Validate optimization results across multiple workload scenarios.
- Review cost calculations and recommendation consistency.
- Test edge cases and error handling.
- Refine the optimization report and prepare for final testing.