# Tests

This file separates four things: tests that **exist**, tests that were **run**
(with the result), **manual** testing, and tests that are **missing**. Nothing is
reported as passing unless it was executed while writing this document.

## How to run

```sh
pnpm install
pnpm --filter api test     # node --import tsx --test test/*.test.mjs
```

No database, network or API keys are needed: the engine tests are pure and the
lead tests only use schemas and a URL helper. The tests use Node's built-in
`node:test` runner and `node:assert`, with `tsx` loading the TypeScript sources.
There is no test runner for `apps/web` or `packages/*`.

## 1. Automated tests that exist (22)

### `apps/api/test/cost-engine.test.mjs` (18 tests)

| # | Test name | What it covers |
| --- | --- | --- |
| 1 | calculates monthly token volumes and current input/output cost | Baseline: 100 requests x 1,000 input / 200 output tokens on `gpt-6.3-astra` gives 100,000 and 20,000 tokens, input cost 0.8, output cost 0.8, total 1.6 |
| 2 | selects the cheapest priced model in the requested quality list | With candidates `gpt-6.2-sol` and `gpt-6-luna`, the engine recommends `gpt-6-luna` and downgrade savings are positive |
| 3 | retains the current model when eligible alternatives cost more | Current `gpt-6-luna`, candidate `gpt-6.2-sol`: no downgrade, savings 0 |
| 4 | calculates cache-read and cache-write savings for repeated input | 40% cacheable: 40,000 eligible tokens, savings 0.30016 (within 1e-12) |
| 5 | calculates batch savings only on the eligible uncached share | Calls `calculateBatch` directly with multiplier 0.5 and share 0.25: savings 1.75, or 1.25 when a cached baseline of 4 is excluded |
| 6 | applies configured batch pricing to the workload batch share | Engine-level, with a test-injected `batchMultiplier: 0.5`: batch savings 0.2 |
| 7 | calculates the weighted cost of a routing split | `calculateRouting(100, 50, 0.3)` returns cost 85, savings 15 |
| 8 | applies the 20 percent committed-capacity assumption once | Current cost 1.6 gives committed savings 0.32 and optimized cost 1.28 |
| 9 | keeps total savings equal to the sum of sequential savings stages | **Double-counting guard.** With caching and batch active, the per-lever breakdown sums to `current - optimized` (within 1e-12) and optimized cost is not negative |
| 10 | aggregates multiple workloads into one report | Two identical workloads: 2 recommendations, current cost 3.2 |
| 11 | supports zero-token and zero-request workloads | Zero requests or zero tokens produce zero cost without errors |
| 12 | rejects a selected catalog model when pricing is missing | `CostEngineValidationError` "No pricing configured" |
| 13 | rejects invalid model IDs | `CostEngineValidationError` "Unsupported provider/model" |
| 14 | skips model candidates without configured pricing | A candidate with no pricing is excluded and reported (**currently failing**, see below) |
| 15 | never reports savings above original monthly cost | With 100% cacheable prefix and a 100% committed-capacity discount, optimized cost is 0 and savings equal the original cost |
| 16 | reports models missing pricing and pricing with no catalog model | `configurationWarnings` contains both kinds of mismatch (**currently failing**, see below) |
| 17 | reports the configured model alternatives and unavailable optimizations | Three alternatives; batch savings 0; skipped reasons for batch, caching and routing appear |
| 18 | rejects negative request and token counts | `CostEngineValidationError` "non-negative integer" |

### `apps/api/test/leads-schema.test.mjs` (4 tests)

| # | Test name | What it covers |
| --- | --- | --- |
| 19 | validates required lead form fields and normalizes optional blank fields | Trims email, turns blank `company`/`role`/`spendBand` into `undefined`, keeps a trimmed spend band |
| 20 | requires a valid report ID and email | A non-UUID `reportId` and malformed email are rejected |
| 21 | rejects fields that the leads table cannot store | An extra `name` field is rejected (`.strict()` schema) |
| 22 | builds the shareable report URL from the frontend origin and public ID | `https://app.example.com/reports/` + `report/id` gives `https://app.example.com/shared/report%2Fid`; a bare origin also works |

### Verified calculation examples

All of these are asserted by the tests above (prices from `pricing.ts`):

| Scenario | Input | Expected output |
| --- | --- | --- |
| Baseline (test 1) | `gpt-6.3-astra` ($8 in / $40 out per 1M), 100 req, 1,000 in, 200 out | 100,000 input tokens x $8/M = 0.8; 20,000 output x $40/M = 0.8; total **1.6** |
| Caching (test 4) | Same, 40% cacheable | eligible 40,000 tokens; baseline 0.32; one write of 400 tokens at $10/M plus 39,600 reads at $0.40/M = 0.01984; savings **0.30016** |
| Batch (test 6) | Same, 25% batch, multiplier 0.5 | (0.8 + 0.8) x 0.25 x (1 - 0.5) = **0.2** |
| Routing (test 7) | cost 100, alternative 50, share 0.3 | 100 x 0.7 + 50 x 0.3 = 85; savings **15** |
| Committed capacity (test 8) | cost 1.6, 20% | savings **0.32**, optimized **1.28** |

Two further examples with full output (not asserted by tests) are worked
through in `ARCHITECTURE.md`, section 5.5; they were produced by running the
engine on 2026-12-21.

## 2. Tests that were actually executed

Executed on **2026-12-21** in this repository (macOS, Node 24 toolchain):

| Command | Result |
| --- | --- |
| `pnpm --filter api test` | **22 tests: 20 passed, 2 failed** (tests 14 and 16) |
| `pnpm --filter api check-types` | Passed (no errors) |
| `pnpm --filter @repo/db check-types` | Passed |
| `pnpm --filter web lint` (`eslint --max-warnings 0`) | Passed (no output) |
| `pnpm --filter web check-types` (`next typegen && tsc --noEmit`) | Passed |
| `pnpm --filter @repo/db build`, `pnpm --filter api build` | Completed without errors |
| `pnpm --filter web build` | Succeeded: `/`, `/analyze`, `/reports/[id]`, `/shared/[id]` generated |

### The two failing tests

They fail because the configuration changed and the tests were not updated.

- **Test 14** expects `mistral-small-2603` to have no pricing. A pricing entry
  for it now exists (the Mistral IDs were reconciled on 2026-12-20).
- **Test 16** expects `configurationWarnings` to include "has no matching
  MODEL_CATALOG entry". Every pricing entry now matches a catalogue entry, so
  that warning no longer occurs (the "in MODEL_CATALOG but has no MODEL_PRICING
  entry" warning still occurs for the two Groq Llama models).

Earlier versions of this file and of `BUILD_LOG.md` recorded 22 passing tests.
That was true before the configuration change. The application behaviour is not
broken by these failures; the assertions are stale. They need to be rewritten
(for example by injecting fixture catalogues through `options.catalog` and
`options.pricing`, as other tests already inject `modelTiers`).

## 3. Coverage by area

| Area | Status |
| --- | --- |
| Unit tests: cost calculations | Covered (tests 1 to 11, 15, 17) |
| Double-counting | Covered (test 9) |
| Input validation: engine | Covered (tests 12, 13, 18) |
| Input validation: lead schema | Covered (tests 19 to 21) |
| Input validation: workload schema (`workloadSchema`) | **Not tested** |
| Validation of LLM output (Groq JSON against `workloadSchema`) | **Not tested.** The assignment requires at least 2 such tests. `extractText` has no tests, mocked or otherwise. |
| API endpoints (HTTP level) | **Not tested.** No supertest or similar; controllers are never invoked. |
| Error handling (`globalErrorHandler`, `HttpError` mapping) | **Not tested** |
| Database integration (insert/select, foreign key) | **Not tested.** No test connects to PostgreSQL. |
| Public report access (404, projection omits internal IDs and contact data) | **Not tested** |
| Lead capture (persistence, report association) | **Only the schema is tested** |
| Email delivery (Resend success and failure, missing configuration) | **Not tested.** Only the URL builder is covered. |
| Frontend tests (components, hooks, forms) | **None.** `apps/web` has no test runner. |
| End-to-end tests | **None** (no Playwright or Cypress) |
| Accessibility and Lighthouse | **Not measured** |
| CI | **No workflow exists** (`.github/` is absent) |

## 4. Manual testing

The repository contains no record of manual test sessions that can be verified
now. Earlier notes in this file (the previous version) stated that the form,
English-description, analysis, report and lead flows were exercised manually in a
browser against a stand-in server that used the real engine and schemas with an
in-memory store, and that `/api/health`, `/api/reports/models` and an
unknown-report 404 were checked against the real Neon database. Those claims are
preserved here as the author's earlier statement; they cannot be re-verified from
the repository. `BUILD_LOG.md` (Day 5) also records an end-to-end manual run from
workload input to report. Creating a report through the real database from the
web app, a real Resend delivery, and the deployed environment have no recorded
manual test. Add dated manual-test notes below when you perform them.

| Date | What was tried | Result |
| --- | --- | --- |
| _[add]_ | | |

## 5. Pending tests (suggested next steps)

1. Fix tests 14 and 16 so they use fixtures rather than the live configuration.
2. Add at least two tests for LLM output validation: valid JSON accepted; wrong
   enum, out-of-range share, non-integer count and missing field rejected.
   Mock the Groq client, or extract the parse-and-validate step into a function.
3. Add HTTP tests for `POST /api/reports`, `GET /api/reports/:publicId`,
   `POST /api/leads` and the extraction endpoint using `app` (now a default and
   named export) with the repository layer mocked.
4. Add a public-projection test that asserts `id`, `publicId` and lead fields
   are absent and that unknown workload keys are dropped.
5. Add a database integration test against a scratch Neon branch or a local
   PostgreSQL.
6. Mock Resend and test success, error and missing-configuration paths.
7. Add component tests and one Playwright flow: form, report, shared link.
8. Add `.github/workflows/ci.yml` running install, `pnpm --filter web lint`,
   `pnpm check-types`, `pnpm --filter api test` and `pnpm build`.
