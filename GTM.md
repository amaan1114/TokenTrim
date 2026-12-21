# Go-to-market

**Evidence status.** No market research, user interviews or competitor analysis
were done for this project (see `CUSTOMER_CONVERSATIONS.md`). Everything below
labelled *Hypothesis* is untested. The only verified facts are about the product
itself, taken from the code. Meterline is a fictional company from the
assignment brief; its gateway and discount are assumptions of the exercise.

## Who it is for (hypothesis)

**Primary user:** a founding engineer or first AI engineer (or a CTO of 5 to 30
people) at a seed to Series A company with an LLM feature in production and a
monthly API bill of roughly $2,000 to $50,000.
**Economic buyer:** the same person at that size, or the engineering lead who
owns the bill.

**Pain points:** one flagship model chosen at launch, a bill that grows with
usage, and no time to benchmark alternatives or test caching and batch.

## The trigger moment (hypothesis)

A finance or founder message such as "why did the OpenAI invoice double?", or a
usage alert after a launch. Likely searches: "reduce OpenAI API cost", "LLM cost
calculator", "GPT vs Claude vs Gemini price comparison", "prompt caching savings
calculator", "cheaper alternative to GPT-4".

## Value proposition and positioning

In about a minute and without signing up, the visitor learns what the workload
costs today, which cheaper models are plausible for their task and quality bar,
and how much caching, batch and the assumed committed-capacity discount might
add. Positioning: **a free, transparent estimate, not a billing tool**. Every
report lists its assumptions and what it skipped. Verified product facts: no
login, plain-English intake, a per-lever breakdown, and a shareable report link.

## Competitors

Not researched. Categories to examine later (hypothesis): provider price pages
and calculators, LLM gateways and observability tools, FinOps products.

## First 100 users in 30 days, no paid budget (hypothesis)

1. **Week 1: Show HN and Product Hunt** with a screenshot of a real report and
   the line "paste your workload, get a report". Reply to every comment.
2. **Week 1 to 2: communities.** Post worked examples (not ads) in r/LLMDevs,
   r/LocalLLaMA, r/SaaS, Indie Hackers and AI-engineering Discord servers
   (for example Latent Space), after checking each one's promotion rules.
3. **Week 2: newsletters.** Pitch one-paragraph blurbs to AI newsletters such as
   TLDR AI and Ben's Bites.
4. **Week 2 to 4: X.** Publish a thread of "what 500k chats a month cost on each
   model", using the example prompts the app already ships. Tag the people
   building in this space.
5. **Throughout: the share loop.** Every report has a public link. Ask each
   user to post their number, and answer "what should I do first?" questions.
6. **Direct outreach:** 20 personal messages a week to founders who have
   publicly complained about API bills.

## A channel only Meterline could use (hypothesis)

Meterline's routing gateway sees real request traffic. An in-product message to
existing gateway customers ("your last 30 days would cost X% less on
Y") would be a pre-filled TokenTrim report. A visitor to a standalone tool
cannot get that. This depends on Meterline having customers and consent to use
their data, neither of which is part of this repository.

## Conversion approach

Results first, email second (implemented), with "email me this report" as the
next step. The brief also asks for a prominent Meterline call offer above
$1,000/month of savings and an honest "already efficient" message below $50.
**Neither is implemented.**

## Week-1 targets (hypothesis, to adjust after launch)

| Metric | Target |
| --- | --- |
| Visitors to `/analyze` | 1,000 |
| Reports created | 200 |
| Report-to-email rate | 15% (30 leads) |
| Leads with large savings | 5 |
| Reports shared or viewed via `/shared/` | 40 |

## Partnerships (hypothesis)

AI newsletter writers, LLM observability tools that could link to an estimate,
and accelerators whose companies receive API credits.

## Risks

- Prices and model names change; stale numbers destroy trust. Prices in this
  version are unverified and batch pricing is absent.
- Estimates assume the cheaper model is "good enough", and the tier lists have no
  cited sources.
- Low repeat use: people run this a few times a year.
- Abuse and cost: no rate limiting or spend cap yet.
- The sales step depends on a fictional company's offer.
