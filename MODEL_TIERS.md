# Model Tiers

This file explains how TokenTrim decides which models are acceptable
replacements for a workload. The data lives in
`apps/api/src/config/model-tiers.ts` (`MODEL_TIERS`), with names and catalogue
tiers in `apps/api/src/config/models.ts`.

> **Evidence status.** The repository does not record a benchmark, leaderboard
> or provider-documentation link for any tier placement, and no benchmark
> scores are stored anywhere in the code or notes. The assignment requires a
> public source for each placement. This document therefore describes the
> *mechanism* and the *current configuration*, and leaves the source column
> below empty for the author to fill in. No benchmark result is claimed here.

## Two different kinds of "tier"

1. **Catalogue tier** (`flagship`, `mid`, `small`): a label on each model in
   `MODEL_CATALOG`. It is shown as a badge in the report and returned as
   `qualityTier` in recommendations.
   - `flagship`: the provider's largest model, intended for advanced reasoning
     and complex tasks.
   - `mid`: a balanced general-purpose model.
   - `small`: a fast, low-cost model for high-volume or simple work.
2. **Quality requirement** (what the user asks for), mapped per task type to a
   list of eligible models in `MODEL_TIERS`:
   - `must_stay_frontier`: "Quality is the product. Stay on top-tier models."
   - `good_enough`: "Strong mid-tier results are acceptable."
   - `cheapest_that_works`: "Optimize for cost. Small models are fine."
   (Labels from `apps/web/constants/options.ts`.)

The engine only uses the second one to decide eligibility. The catalogue tier is
informational. The two do not line up exactly, as shown below.

## Supported task categories

`chat`, `classification_extraction`, `summarization`, `code_generation`,
`rag_qa`, `agentic` (the `taskType` enum in `workload.schema.ts`).

## Selection methodology

For a workload with task type *T* and quality requirement *Q*:

1. Take the model IDs listed in `MODEL_TIERS[T][Q]`.
2. Drop any ID that is not in the catalogue, has no pricing entry, or has
   invalid pricing. Each drop is reported in the report's skipped notes.
3. Drop the workload's current model.
4. Price the remaining candidates at the workload's volume (standard rates) and
   sort by monthly cost.
5. Recommend the cheapest candidate only if it is strictly cheaper than the
   current model. Otherwise keep the current model.
6. The three cheapest candidates are shown as alternatives with the catalogue
   description as the stated trade-off.

Cost is the only ranking criterion once a model is in the list. There is no
per-task score, latency or context-window comparison in the code.

## Current configuration

Catalogue tier of each listed model is in parentheses.

### `chat`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Gemini 4 Carbon (flagship), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), DeepSeek V4 Pro (flagship), Mistral Large 4 (flagship) |
| Cheapest that works (`cheapest_that_works`) | Gemini 4 Hydrogen (small), DeepSeek V4.1 Flash (small), Claude Haiku 5.5 (small), GPT-6 Luna (small), Mistral Small 4 (mid), GPT OSS 20B (small), Ministral 3 (8B) (small) |

### `classification_extraction`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), Gemini 4 Hydrogen (small), DeepSeek V4.1 Flash (small) |
| Cheapest that works (`cheapest_that_works`) | Claude Haiku 5.5 (small), GPT-6 Luna (small), Mistral Small 4 (mid), Ministral 3 (8B) (small), GPT OSS 20B (small) |

### `summarization`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Gemini 4 Carbon (flagship), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), Gemini 4 Hydrogen (small), DeepSeek V4 Pro (flagship) |
| Cheapest that works (`cheapest_that_works`) | DeepSeek V4.1 Flash (small), Claude Haiku 5.5 (small), GPT-6 Luna (small), Mistral Small 4 (mid), Ministral 3 (8B) (small), GPT OSS 20B (small) |

### `code_generation`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), Gemini 4 Carbon (flagship), Mistral Large 4 (flagship), DeepSeek V4 Pro (flagship), GPT-OSS 120B (flagship) |
| Cheapest that works (`cheapest_that_works`) | DeepSeek V4.1 Flash (small), Gemini 4 Hydrogen (small), GPT OSS 20B (small), Mistral Small 4 (mid), GPT-6 Luna (small) |

### `rag_qa`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Gemini 4 Carbon (flagship), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), Gemini 4 Hydrogen (small), DeepSeek V4 Pro (flagship), Mistral Large 4 (flagship) |
| Cheapest that works (`cheapest_that_works`) | DeepSeek V4.1 Flash (small), Claude Haiku 5.5 (small), GPT-6 Luna (small), Mistral Small 4 (mid), GPT OSS 20B (small) |

### `agentic`

| Quality requirement | Eligible models (catalogue tier) |
| --- | --- |
| Must stay frontier (`must_stay_frontier`) | GPT-6.3 Astra (flagship), Gemini 4 Neon (mid), Claude Opus 5.5 (flagship) |
| Good enough (`good_enough`) | GPT-6.2 Sol (mid), Claude Sonnet 5.5 (mid), Gemini 4 Carbon (flagship), Mistral Large 4 (flagship), DeepSeek V4 Pro (flagship), GPT-OSS 120B (flagship) |
| Cheapest that works (`cheapest_that_works`) | DeepSeek V4.1 Flash (small), Gemini 4 Hydrogen (small), GPT OSS 20B (small) |

Observations from the configuration:

- **28 placements** list a model whose catalogue tier differs from what the
  requirement name suggests (`must_stay_frontier` = flagship, `good_enough` =
  mid, `cheapest_that_works` = small). Examples: `gemini-4-neon` (mid) is
  listed as frontier for every task; `deepseek-v4-pro`, `mistral-large-4-0`
  (flagship) are listed under `good_enough`; `mistral-small-2603` (mid) is
  listed under `cheapest_that_works`; `gemini-4-hydrogen` and `deepseek-flash`
  (small) are listed under `good_enough` for some tasks. These look like
  deliberate judgment calls, but no reasoning is recorded for them.
- `gemini-4-carbon` (flagship) is not listed as frontier for
  `classification_extraction`, `code_generation` or `agentic`, but is listed as
  `good_enough` for `code_generation` and `agentic`.
- The two Groq Llama models (`llama-3.3-70b-versatile`, `llama-3.1-8b-instant`)
  are in the catalogue but in no tier list, so they are never recommended.
- `claude-opus-5-5`, `gpt-6.3-astra` and `gemini-4-neon` appear in every
  `must_stay_frontier` list. DeepSeek and Mistral models never do.

## Why a model can be left out of an optimization

| Reason | Where it is enforced |
| --- | --- |
| It is not in the tier list for this task and quality requirement. | `optimize-model.ts` |
| It is not in `MODEL_CATALOG`. | Reported as "Candidate ... is not present in the model catalog." |
| It has no entry in `MODEL_PRICING`. | Reported as "has no pricing and was excluded." |
| Its pricing fails validation (negative or non-finite rate, wrong currency or unit, invalid batch multiplier). | Reported as "has invalid pricing". |
| It is the model the user already uses. | Skipped as a candidate. |
| It is not cheaper than the current model. | The current model is retained: "no eligible replacement is cheaper". |
| Caching or batch data for the selected model is incomplete. | The lever is skipped and noted. The model can still be recommended. |

## Limitations

- **No cited evidence.** Tier placement is configuration, not measurement. The
  report's assumptions state that "tier membership reflects configured benchmark
  assumptions and does not guarantee equivalent quality", but no benchmark is
  recorded.
- **Task-agnostic quality for your data.** A model that is adequate on public
  benchmarks may fail on a team's own prompts or output formats. TokenTrim does
  not test models on the user's data.
- **Cost-only ranking.** The cheapest eligible model is recommended even if a
  slightly dearer one would be a safer choice. Latency, context length, rate
  limits, safety behaviour and regional availability are not compared.
- **Static lists.** Models and prices change often. Any new model must be added
  to the catalogue, pricing table and tier lists by hand.
- **Routing** reuses the same eligibility list as the downgrade step, so it
  never finds an additional model (see `ARCHITECTURE.md`, section 5.6).

## Placement sources (to be completed)

The assignment asks for a source for every placement and a note about where
judgment was used. Fill in this table. Do not add a benchmark you have not
opened.

| Task type | Quality requirement | Source (benchmark, leaderboard or provider doc URL) | Where judgment was used |
| --- | --- | --- | --- |
| `chat` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `chat` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `chat` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
| `classification_extraction` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `classification_extraction` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `classification_extraction` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
| `summarization` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `summarization` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `summarization` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
| `code_generation` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `code_generation` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `code_generation` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
| `rag_qa` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `rag_qa` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `rag_qa` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
| `agentic` | Must stay frontier | _[add link]_ | _[add: where judgment was used]_ |
| `agentic` | Good enough | _[add link]_ | _[add: where judgment was used]_ |
| `agentic` | Cheapest that works | _[add link]_ | _[add: where judgment was used]_ |
