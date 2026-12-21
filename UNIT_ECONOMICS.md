# Unit economics

**Status.** TokenTrim has no customers, revenue or usage data. Every figure is
an **illustrative assumption (A)** or **derived from the repository (R)**.
Meterline is fictional, so its margins are invented for the exercise.

## Revenue model

The tool is free. It is a lead-generation asset: revenue would come from
Meterline selling committed-capacity contracts to visitors with large, inefficient
workloads (the brief's assumption of a flat 20% discount). Possible later plans
(hypothesis): a free report; paid price-change alerts; a team plan with saved
workloads and history.

## What a converted customer is worth (A)

| Assumption | Value |
| --- | --- |
| Committed spend per customer | $5,000/month ($60,000/year) |
| Meterline gross margin on that spend | 15% |
| Gross profit per customer per year | $9,000 |
| Average customer life | 18 months |
| Lifetime gross profit (LTV) | **$13,500** |

## Cost of serving a report

| Item | Estimate |
| --- | --- |
| Cost engine | Runs in the API process; no per-report fee. |
| Groq extraction | At most about **$0.00044** per call (R/A): the configured `openai/gpt-oss-20b` price ($0.17 in, $0.36 out per 1M tokens) with an assumed 1,500 input and 512 output tokens. 10,000 extractions is roughly **$4.40**. |
| Database | One report row plus an optional lead row. Neon cost depends on the plan, which was not checked. |
| Email | One Resend email per lead. Pricing and free-tier limits were not checked. |
| Hosting | Vercel plan not decided. |

Verified: the code has no daily spend cap, so the Groq figure is an estimate of
normal use and not a guaranteed ceiling. The brief requires a cap of $5/day.

**Gross margin methodology.** (revenue - cost of revenue) / revenue. For the
free tool, cost of revenue is Groq, email, hosting and database per report. For
a customer, it is Meterline's cost of the capacity it resells, which dwarfs the
tool's serving cost.

## Customer acquisition cost (A)

No paid budget, so cost is founder time. Assume $50/hour and these hours per
30-day channel (see `GTM.md`): Show HN/Product Hunt 10 h, communities 15 h,
newsletters 5 h, X 10 h, outreach 20 h. That is 60 h, or **$3,000**.

If a month brings 1 paying customer, CAC is $3,000, and at 2 it is $1,500. A
common 3:1 LTV/CAC rule of thumb allows up to $4,500 per customer here, so
profitability needs at least **0.67 paying customers a month** (A) at this
cost.

## Required conversion rates (A)

| Step | Rate assumed |
| --- | --- |
| Visitor to report created | 20% |
| Report to email lead | 15% |
| Lead to qualified (savings over $1,000/month) | 10% |
| Qualified lead to call booked | 50% |
| Call to paying customer | 20% |

Compounded, one paying customer needs about 1 / (0.20 x 0.15 x 0.10 x 0.50 x 0.20)
= **3,333 visitors**.

## What must be true for $1M ARR in 18 months (A)

ARR counted as customers' committed spend: $1,000,000 / $60,000 = **17
customers**.

| Stage | Needed |
| --- | --- |
| Paying customers | 17 |
| Calls (20% close) | 85 |
| Qualified leads (50% book) | 170 |
| Leads (10% qualified) | 1,700 |
| Reports (15% email) | 11,333 |
| Visitors (20% report) | about 56,700 |

That is about 105 visitors a day and 630 reports a month for 18 months.
Counting gross profit ($9,000 per customer) would need 111 customers, 6.5 times
more. At 17 customers over 18 months, $3,000/month of effort gives a CAC of about
$3,200, under the $4,500 limit.

## Risks

- The 15% margin, $5,000 contract size and all conversion rates are guesses; a
  single real conversation could change them by multiples.
- The app does not yet flag high-savings visitors or offer a call.
- Estimates rest on unverified prices (`PRICING_SOURCES.md`), which could cost
  credibility with the qualified leads this plan depends on.
- Unprotected LLM and email endpoints could be abused, raising cost.
- Use is a few times a year, so repeat revenue is unlikely.
