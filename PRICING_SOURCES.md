# Pricing Sources

This file lists every price the cost engine can use. It is a transcription of
`apps/api/src/config/pricing.ts` (the single source of truth, type
`ModelPricing`), joined with the model names and tiers in
`apps/api/src/config/models.ts`.

## How to read this file

- **Currency and unit:** every price is USD per 1,000,000 tokens
  (`currency: "USD"`, `unit: "per_1m_tokens"`). The engine rejects any other
  currency or unit.
- **Source URL and date:** each entry's `sourceUrl` and `checkedAt` fields are
  reproduced as "official source" and "checked". The dates are the values
  recorded in the configuration (all `2026-12-18`).
- **Verification status:** the prices, model IDs and dates below are copied from
  the configuration. They were **not independently re-checked against the live
  provider pages while writing this document**, and the repository contains no
  saved copy of those pages or other pricing research. Before submitting, open
  each URL, confirm the numbers and update `checkedAt`.
- The `sourceUrl` values are provider pricing landing pages, not deep links to a
  specific model's row.
- "n/a" means the configuration has no value, and the engine treats the
  capability as unavailable. No missing price has been assumed or estimated.

## Prices by provider

### OpenAI (`openai`)

- **GPT-6.3 Astra** (`gpt-6.3-astra`, flagship): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.4; cache write: short $10, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **GPT-6.2 Sol** (`gpt-6.2-sol`, mid): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.1; cache write: short $2.5, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **GPT-6 Luna** (`gpt-6-luna`, small): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.01; cache write: short $0.125, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)

### Anthropic (`anthropic`)

- **Claude Opus 5.5** (`claude-opus-5-5`, flagship): input $4 / output $20 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-18
  - Cached input (read): $0.2; cache write: short $5, long $8 (long write is stored but not used by the engine)
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Claude Sonnet 5.5** (`claude-sonnet-5-5`, mid): input $2 / output $10 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-18
  - Cached input (read): $0.1; cache write: short $2.5, long $4 (long write is stored but not used by the engine)
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Claude Haiku 5.5** (`claude-haiku-5-5`, small): input $0.1 / output $0.5 per 1M tokens — https://docs.anthropic.com/en/docs/about-claude/pricing — checked 2026-12-18
  - Cached input (read): $0.01; cache write: short $0.125, long $0.2 (long write is stored but not used by the engine)
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
  - Long context (average input above 100,000 tokens): input $0.5 / output $2.5; cached input $0.05; cache write $0.625

### Google Gemini (`google`)

- **Gemini 4 Carbon** (`gemini-4-carbon`, flagship): input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.2; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Gemini 4 Neon** (`gemini-4-neon`, mid): input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.15; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Gemini 4 Hydrogen** (`gemini-4-hydrogen`, small): input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
  - Cached input (read): $0.075; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)

### Mistral (`mistral`)

- **Mistral Large 4** (`mistral-large-4-0`, flagship): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Cached input (read): $0.07; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Mistral Small 4** (`mistral-small-2603`, mid): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Cached input (read): $0.015; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Ministral 3 (8B)** (`ministral-8b-2512`, small): input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Cached input (read): n/a; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)

### DeepSeek (`deepseek`)

- **DeepSeek V4.1 Flash** (`deepseek-flash`, small): input $0.22 / output $0.66 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
  - Cached input (read): $0.007; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
  - Scheduled (stored, not used): peak $0.44 / $1.32, off-peak $0.22 / $0.66 (cached input peak $0.014, off-peak $0.007)
- **DeepSeek V4 Pro** (`deepseek-v4-pro`, flagship): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
  - Cached input (read): $0.022; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
  - Scheduled (stored, not used): peak $1.32 / $3.96, off-peak $0.66 / $1.98 (cached input peak $0.044, off-peak $0.022)

### Groq (`groq`)

- **GPT-OSS 120B** (`openai/gpt-oss-120b`, flagship): input $0.33 / output $0.71 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-18
  - Cached input (read): n/a; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **GPT OSS 20B** (`openai/gpt-oss-20b`, small): input $0.17 / output $0.36 per 1M tokens — https://groq.com/pricing/ — checked 2026-12-18
  - Cached input (read): n/a; cache write: short n/a, long n/a
  - Batch multiplier: `null` (no verified batch price; batch savings skipped)
- **Llama 3.3 70B** (`llama-3.3-70b-versatile`, mid): **no pricing entry; price not available in this repository** — it cannot be selected or recommended
- **Llama 3.1 8B** (`llama-3.1-8b-instant`, small): **no pricing entry; price not available in this repository** — it cannot be selected or recommended


## How the engine uses these fields

| Field | Use in the engine |
| --- | --- |
| `standard.input`, `standard.output` | Baseline and recommended cost for every model (required, must be finite and non-negative). |
| `standard.cachedInput` | Cache-read price for prompt caching. |
| `cacheWrite.short` | Cache-write price. The engine assumes one short-lived write per workload per month. `cacheWrite.long` is stored but never used. |
| `longContext` | Used instead of `standard` for the whole workload when `avgInputTokens` exceeds `longContext.threshold`. Only `claude-haiku-5-5` has one. |
| `scheduled` (peak and off-peak) | **Not used.** Workloads have no timing field, so standard rates apply. Only DeepSeek models define it. |
| `batchMultiplier` | Fraction of the standard price charged for batch traffic (0 to 1). `null` means "no verified batch price", and batch savings are skipped. **All models are `null` today.** |

## Pricing assumptions and restrictions

1. **Standard rates only.** Scheduled (peak/off-peak) prices are recorded for
   `deepseek-flash` and `deepseek-v4-pro` but ignored.
2. **Long-context pricing** applies to the entire workload (input, output and
   cache rates) when the *average* input tokens per request exceed the
   threshold. It does not model a per-request mix of short and long prompts.
3. **Caching** is only calculated for models with both `cachedInput` and
   `cacheWrite.short` (OpenAI and Anthropic entries). Google, Mistral, DeepSeek
   and Groq entries have cached-input prices where listed but no cache-write
   price, so caching is skipped and reported. No cache duration, minimum prefix
   length or expiry rules are modelled.
4. **Batch pricing is not available for any model** because no multiplier has
   been verified. This is a deliberate gap, not a statement that providers
   offer no batch discount. The landing page mentions "typical batch discount
   where offered", which is general copy, not a configured price.
5. **Committed capacity.** The 20% Meterline discount is the assignment's flat
   assumption, not a provider price. It is not stored in `pricing.ts`; it is a
   default in `cost-engine/index.ts`.
6. **Models in the catalogue without a price** (`llama-3.3-70b-versatile`,
   `llama-3.1-8b-instant`) are reported in the report's configuration warnings
   and are never selected or recommended.
7. **Provider restrictions** such as free tiers, regional pricing, volume
   tiers, fine-tuning or tool-call surcharges are not modelled.

## Items to verify manually

- [ ] Each model's input, output and cached-input price against its provider
      page, and update `checkedAt`.
- [ ] Cache-write prices for OpenAI and Anthropic, and whether Google, Mistral
      and DeepSeek charge for cache writes.
- [ ] Batch pricing for every provider, then set `batchMultiplier`.
- [ ] The long-context threshold and rates for Haiku and whether other models
      have long-context pricing.
