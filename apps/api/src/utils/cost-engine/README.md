# Cost optimization engine

`optimizeWorkloads(workloads, options?)` is a synchronous TypeScript function
that returns a report for one or more validated workloads. It has no Express,
database, or external API dependencies. `createReportService` calls it with the
validated form workload and persists the result separately.

## Calculation order

For each workload, the engine:

1. Prices monthly input and output tokens using the selected model's configured
   USD-per-million rates (using long-context rates only when the average input
   tokens per request exceed the configured threshold).
2. Selects the cheapest replacement with both a catalog entry and pricing in
   the configured task/quality candidate list. If none is cheaper, the current
   model is retained.
3. Estimates cache savings on the selected model, then applies batch pricing
   only to eligible, uncached input and output spend.
4. Attempts routing on the resulting cost, then applies the committed-capacity
   discount once.
5. Rounds final monetary outputs to six decimal places and reports skipped
   options and configuration warnings.

Cache estimates assume one short-retention cache write per workload per month;
the remaining eligible prefix tokens are treated as reads. The workload has no
distinct-prefix count or cache-duration field, so this is an explicit modeling
assumption, not a provider guarantee. Cache savings are omitted unless both
read and write prices are present and yield net savings.

Batch estimates require a non-null configured batch multiplier. All current
`batchMultiplier` values are `null`, so batch savings are currently skipped.
Scheduled prices are not used because workloads do not describe when requests
occur.

## Explicit assumptions and limitations

- Routing defaults to 30% of requests and is configurable through
  `routingShare`. Routed traffic uses standard pricing and does not receive
  additional cache or batch discounts.
- Model downgrade chooses the cheapest model in the requested tier list before
  routing. Routing must then use a cheaper model from that same quality-eligible
  list. Under this shared candidate set, routing is skipped: when a downgrade
  occurs, it has already selected the cheapest candidate; when it does not,
  there is no candidate cheaper than the current model. The workload schema has
  no separate quality requirement for easy requests, so the engine does not
  invent one. Routing can become actionable when easy-request eligibility is
  modeled separately.
- A flat 20% Meterline committed-capacity discount is applied once to all
  remaining spend. This is an assignment assumption, not a verified
  commercial quote. The configuration has no separate Meterline-eligible
  traffic share.
- `MODEL_TIERS` membership is used as configured; benchmark-based membership
  does not guarantee equivalent quality in a production workload.
- A model without matching catalog and pricing entries is not selected.
  Missing candidate prices are reported and skipped; missing pricing for the
  current model is a validation error.

## Configuration gaps found

- `MODEL_CATALOG` lists `mistral-small-2603`, while `MODEL_PRICING` lists
  `mistral-small-4`.
- `MODEL_CATALOG` lists `ministral-8b-2512`, while `MODEL_PRICING` lists
  `ministral-3-8b`.
- `MODEL_CATALOG` lists Groq's `llama-3.3-70b-versatile` and
  `llama-3.1-8b-instant` without matching pricing entries.
- The two Mistral pricing IDs above have no matching catalog entries.
- Google model entries provide cached-input prices but no cache-write prices,
  so caching is skipped for them.

The engine surfaces these inconsistencies in `configurationWarnings` and
`skippedOptimizations`; it does not substitute IDs, prices, or provider
capabilities.
