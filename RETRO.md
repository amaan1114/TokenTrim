# Retrospective

Everything below that describes code, dates or results was checked against the
repository. Items in `[square brackets]` are personal recollections, ratings or
opinions that only the author can supply. They are left blank rather than
invented.

## Part 1: The five assignment questions

### 1. The hardest bug

The hardest problem in the repository history is routing that could never
fire. On Day 3 the engine implemented routing (send 30% of requests to a cheaper
model), but every report came back with "intelligent routing skipped because no
cheaper, priced model remains in the quality-eligible candidate list".

The cause is structural. Downgrade selection already picks the cheapest model in
`MODEL_TIERS[task][quality]`, and routing is only allowed to choose from that same
list, so there is never a cheaper candidate left. When no downgrade happens, no
candidate is cheaper than the current model either, so the answer is the same.
It was found by writing tests: the weighted-cost arithmetic passed in isolation
(`calculateRouting(100, 50, 0.3)` gives 85), but no end-to-end routing result
could be produced from the shipped configuration.

[Author: what you suspected first and what you tried before reaching this
conclusion.]

It was not fixed. A fix needs a separate definition of which models may handle
"easy" requests, and the workload schema has no input for that. Rather than relax
the quality requirement silently, the engine reports the skip on every report.
This is documented in `ARCHITECTURE.md` (section 5.6) and is an honest gap: one of
the four levers named in the brief is currently inactive. Batch pricing is also
inactive because no multiplier was verified.

### 2. A decision reversed during the week

The repository shows two changes of direction.

**Public link.** Through Day 5 the emailed link and the creator's link were the
same page (`/reports/<publicId>`), and the lead form appeared there whenever the
browser remembered the report's UUID. On Day 6 the email was changed to point to a
new read-only page, `/shared/<publicId>`, which never shows the lead form. The
reason was that a link meant to be shared should not carry an "email me this
report" prompt. The `FRONTEND_URL` convention changed with it: it used to be
`<web origin>/reports` and is now just the origin.

**Report page actions.** The report header originally had "Copy link" and
"Export" (JSON and print) buttons, plus a "Copy report link" button in the footer.
They were removed on Day 6.

[Author: what changed your mind in each case, and any decision you reversed that
is not visible in the code.]

### 3. How the intake prompt evolved

The repository contains one version of the prompt. There are no earlier versions
and no recorded failing inputs, so this answer cannot be written from the code.
What the code does show is where the current prompt is weak:

- The prompt does not list the supported model IDs, so a description such as "we
  use GPT-4" can yield a model ID that is not in the catalogue, which makes
  `POST /api/reports` fail with "Unsupported provider/model". The example prompts
  in the web app avoid this by writing the exact ID next to the name.
- The prompt asks for "conservative" values for missing fields, but the output
  does not say which values were guessed.
- The schema sent to Groq omits numeric ranges, so range checks happen only in
  code afterwards.

[Author: one input that broke an early version, what the model returned and how
you changed the prompt or schema.]

### 4. How AI coding tools were used

From the repository and `BUILD_LOG.md`: Claude was used for the frontend
(Day 5: "begin frontend development separately with Claude"), and the repository
includes two design skill folders (`.agents/skills/interface-design` and
`make-interfaces-feel-better`), which suggests they were part of the UI workflow. Claude Code was also
used on Day 6 for UI fixes, the shared-report route, the email template, an
`async`/`await` refactor of the web API layer, the Vercel configuration and this
documentation.

The parts that were designed by hand and checked by tests are the deterministic
cost engine and its tests (Day 3), which is where correctness matters most.

[Author: which tools you used for what, what you did not trust them with, and one
specific time they were wrong and you caught it.]

### 5. Self-rating (1 to 10)

The author must provide these. They are not estimated here.

| Dimension | Rating | One-sentence reasoning |
| --- | --- | --- |
| Discipline | [ ] | [ ] |
| Code quality | [ ] | [ ] |
| Design sense | [ ] | [ ] |
| Problem-solving | [ ] | [ ] |
| Product thinking | [ ] | [ ] |

## Part 2: Engineering retrospective

### What went well

- **A pure, testable engine.** The cost engine takes data in and returns data out,
  with no Express, database or network. Its tests inject small fixtures for
  tiers and pricing, and all 22 tests pass today.
- **Honest handling of unknowns.** Missing batch prices, missing cache-write
  prices and models without pricing are skipped and reported instead of guessed.
  `configurationWarnings` caught the catalogue/pricing mismatches.
- **One schema for three entry points.** `workloadSchema` guards the form, the
  Groq output and the API body.
- **Steady schedule.** There are commits on six distinct calendar days (Dec 16 to
  Dec 21), and the log has an entry for each day.
- **Public projection as an allowlist.** The public report response is built
  field by field and parses workloads with the schema, so adding a column to the
  database does not leak it by accident.

### Technical challenges

- Making savings additive: pricing each lever on what the previous one left, and
  reconciling rounding so the breakdown sums to the headline saving.
- `publicId` is a bcrypt hash containing `$` and `/`, which needs encoding in
  every URL and API path.
- Lead capture needs the report's internal UUID, but the public API must not
  return it; the app remembers the UUID in `localStorage` for the creator.
- Keeping the catalogue, pricing and tier tables consistent by hand.

### Decisions that worked

- Separating the engine from the HTTP and database layers.
- Storing a JSONB snapshot of each report, so old reports do not change when
  prices change.
- Storing the lead before sending email, so a mail failure does not lose the
  lead.
- A same-origin `/api` proxy rather than adding CORS.

### Decisions that could have been better

- **Tier lists with no sources.** Placements in `model-tiers.ts` have no
  recorded benchmark or documentation, which the brief requires, and 28 of them
  do not match the catalogue tier.
- **`bcrypt` for a public ID.** It works, but a short random token would be
  URL-safe, cheaper to generate (bcrypt cost 10 is deliberately slow) and could
  be revoked.
- **One workload per report in the UI**, although the engine supports many.
- **Writing the engine before the pricing was verified**, which left batch
  pricing unusable.
- **Documentation drifted from the code** more than once (tests, endpoints,
  configuration gaps), because notes were written per day rather than checked
  at the end.

### Mistakes and how they were resolved

| Mistake | Resolution |
| --- | --- |
| Catalogue and pricing used different IDs for two Mistral models | The pricing IDs were renamed in the Day 5 commit. Two tests still asserted the old mismatch and failed; they were rewritten to use injected fixtures on Day 6. |
| Docs described the public endpoint as `/api/public/reports/:publicId` | The route is `GET /api/reports/:publicId`; docs corrected. |
| `FRONTEND_URL` had to end in `/reports`, so a mis-set variable broke email links | The link builder now uses only the origin and a fixed `/shared/` path. |
| Public link and creator link were the same page | Separate `/shared/<publicId>` page added on Day 6. |

### What I learned about LLM pricing and optimization

These observations come from the shipped price table (see `PRICING_SOURCES.md`),
not from outside research.

- **Output tokens dominate.** In the configured prices output costs about 5x input
  for OpenAI, Anthropic and Google, and 3x for Mistral Large and DeepSeek. In the
  worked example in `ARCHITECTURE.md`, 200M output tokens cost $8,000 while 750M
  input tokens cost $6,000.
- **Model choice is the biggest lever by far.** In that example the downgrade
  saves $13,109 of $13,287, and caching, batch and routing contribute nothing.
  Flagship-to-small input prices differ by up to 80x (`gpt-6.3-astra` at $8 versus
  `gpt-6-luna` at $0.10 per million).
- **Caching is conditional.** Cache writes can cost more than normal input
  (`gpt-6.3-astra` writes at $10 against $8 input), so the saving depends on
  reads outnumbering writes, and not every provider exposes a write price.
- **Applying levers to the wrong model gives phantom savings.** Caching must be
  priced on the model you recommend, not the one you replace.
- **Prices need a date and a source.** Without verified batch prices, an honest
  tool must say "unknown".

### What I learned about backend and full-stack development

- Validate once at the boundary and share the schema; do not trust LLM output.
- Keep secrets, third-party calls and calculations on the server.
- Decide early what a public URL may expose, and build the response from an
  allowlist.
- Monorepo packages consumed from `dist` need an explicit build step.
- Same-origin proxying avoids CORS but adds a deployment-specific routing layer
  (a Next.js rewrite locally, a top-level rewrite on Vercel).

### What I would improve with more time

1. Add rate limiting, a server-side length cap and a daily spend cap on the LLM
   endpoint, and define what happens when the cap is hit.
2. Show extracted fields for review and mark inferred values; persist form state.
3. Verify every price and batch multiplier, then cite a source for every tier
   placement.
4. Make routing work with its own eligibility rule.
5. Add the Open Graph image, the high- and low-savings messaging, and multiple
   workload lines in the UI.
6. Add LLM-output, HTTP, database and email tests, and restore a CI workflow
   (removed because of a GitHub billing lock) once the account is unlocked.
7. Interview three real users (see `CUSTOMER_CONVERSATIONS.md`).

### Future technical improvements

- Versioned price data with an automated verification job and "price changed"
  re-runs.
- Short revocable share tokens instead of the bcrypt public ID.
- A queue for email with retries and delivery status.
- Structured logging, error and latency metrics (see `METRICS.md`).
- A usage-CSV import and a live spot-check as optional features from the brief.
