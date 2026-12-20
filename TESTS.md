# Tests

## Cost optimization engine

The API uses Node.js's built-in `node:test` runner with `tsx` to load the
TypeScript engine. Run the suite with:

```sh
pnpm --filter api test
```

The current suite contains 22 passing tests: 18 cost-engine tests in
`apps/api/test/cost-engine.test.mjs` and 4 lead form/report-link tests in
`apps/api/test/leads-schema.test.mjs`:

- Baseline monthly input/output token volumes and cost using configured model
  rates.
- Cheapest model selection within the requested task/quality candidate list,
  and retaining the current model when eligible alternatives cost more.
- Prompt-cache read/write pricing and savings for repeated input.
- Batch savings on eligible uncached traffic, including an engine-level test
  with a test-only batch multiplier. The checked-in model configuration has no
  verified batch multipliers, so it skips batch optimization.
- Weighted 30% routing-cost arithmetic.
- The 20% committed-capacity assumption applied once.
- Sequential savings breakdown consistency, including prevention of
  double-counting.
- Aggregation of multiple workloads and zero-token/zero-request calculations.
- Missing current-model pricing, missing candidate pricing, invalid model IDs,
  and negative request counts.
- Savings capped at the original monthly cost, plus configuration warnings,
  top alternatives, and skipped optimizations for the current configuration.
- Lead form required fields, optional blank-field normalization, rejection of
  unsupported fields, and construction of the shareable report URL.

## Not yet tested

- Public report retrieval, invalid public IDs/404 behavior, or assertions that
  the endpoint omits internal identifiers, raw workloads, and contact data.
- Lead repository persistence/foreign-key behavior and report-to-public-ID
  association.
- Resend delivery success, provider errors, missing-configuration behavior, and
  service behavior after an email failure.
- The routing helper's weighted calculation is tested, but an end-to-end
  routing recommendation is not: after downgrade selection, the current shared
  quality-candidate list has no cheaper candidate left for routing.
- Batch calculation is exercised with a test-only multiplier override; no
  configured provider currently has a verified batch multiplier.
- No HTTP/controller or database-backed integration tests are present. The
  suite does not connect to PostgreSQL or call Resend. No manual endpoint or
  email-provider test is recorded.
- Cache retention duration and multiple distinct cache prefixes are not tested;
  neither is represented in the workload input.
- Zero requests are accepted by the standalone engine, but `workloadSchema`
  currently requires `requestsPerMonth` to be positive at the API boundary.

## Web app

`apps/web` has no automated tests. Its checks are `pnpm --filter web lint`,
`check-types`, and `build`. The form, English-description, analysis, report, and
lead-form flows were exercised manually in a browser against a stand-in server
that used the API's real cost engine and schemas with an in-memory store, and the
real API's `/api/health`, `/api/reports/models`, and unknown-report 404 were
checked against the Neon database. A report was not created through the real
database from the web app.
