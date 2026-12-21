# Landing copy

This file records the messaging that is **live in the web app** (source file
noted for each block), followed by the items the assignment asks for that are
**not on the site yet**, written as proposals and clearly labelled. Check any
claim against the app before publishing it.

## Live copy

### Navigation (`components/layout/navbar.tsx`)

Why it costs more · How it works · Features · primary button "Analyze Your
Workload" (`/analyze`).

### Hero (`components/landing/hero.tsx`)

- **Eyebrow:** LLM cost optimization
- **Headline (7 words):** Your LLM bill has slack. We find it.
- **Subheadline (28 words):** Describe your workload and TokenTrim prices it
  against every major provider, then shows the cheaper model, the cacheable
  prompt prefix and the batch jobs hiding in your spend.
- **Primary CTA:** Analyze Your Workload
- **Secondary CTA:** See How It Works
- **Reassurance line:** No signup. Takes about a minute.
- **Illustration** (`report-preview.tsx`, badge "Example"): a sample report with
  "$8,640" struck through, "$3,647", "-58%", "$4,993 saved every month" and three
  lever bars. The numbers are static examples, not live data.

### Problem (`components/landing/problem.tsx`)

**Eyebrow:** The problem. **Title:** LLM spend grows quietly, then all at once.
**Lead:** Usage scales with every user and every feature. The bill rarely tells
you which of three common inefficiencies is responsible.

1. **The default model is rarely the right one.** Teams pick a flagship model
   during the prototype and never revisit it. Per million input tokens, GPT-6.3
   Astra lists at $8 and GPT-6 Luna at $0.10. Plenty of production tasks do not
   need the difference. Stat: **80x** price gap between flagship and small tiers.
2. **The same tokens are paid for over and over.** System prompts, policy text,
   schemas and tool definitions repeat on every request. Without prompt caching
   you re-buy them at full price, millions of times a month. Stat: **10x**
   cheaper cached input on most providers.
3. **Nothing is sorted by urgency.** Backfills, nightly enrichment and bulk
   extraction run through the same real-time endpoint as live chat. Providers
   discount asynchronous work, but only if you split it out. Stat: **50%**
   typical batch discount where offered.

### How it works (`components/landing/how-it-works.tsx`)

**Title:** From a description to a plan in three steps.

1. **Describe your workload.** Fill in a short form or just write it out in plain
   English: volume, token sizes, task and the quality you need. *(Form or free
   text)*
2. **We run the analysis.** TokenTrim prices your current setup, screens
   alternative models against your quality bar, then layers on caching and
   batching in order. *(Model, cache, batch)*
3. **Get a report you can act on.** See the new monthly cost, each
   recommendation with its trade-offs, and every assumption behind the numbers.
   *(Shareable link)*

### Features (`components/landing/features.tsx`)

**Title:** Everything needed to decide what to change first. **Lead:** Each
report shows the saving, the reasoning and the trade-off for every
recommendation, so you are not asked to take a number on faith.

| Feature | Copy |
| --- | --- |
| Cost analysis | A line-by-line view of what your workload costs today, split by input and output tokens. |
| Model comparison | Alternatives from five providers, filtered to your task and quality bar, each priced against your own volume. |
| Prompt caching opportunities | Finds the repeated prefix in your prompts and prices cache reads and writes explicitly. |
| Batch processing opportunities | Flags work that can wait and applies each provider's real batch discount. |
| Savings projections | Monthly and annual figures, with each lever shown separately so you can sequence the work. |

### Final call to action (`components/landing/final-cta.tsx`)

**Headline:** Find out what your workload should cost. **Body:** One description
in, one report out. See the savings before you change a line of code.
**Button:** Analyze Your Workload.

### Footer (`components/layout/footer.tsx`)

Tagline: "See what your LLM workload costs, and what it could cost, in about a
minute." Links: Analyze a workload, How it works, Why costs drift, Features.
Legal line: "© 2026 TokenTrim. Estimates use published list prices and are not
billing advice."

### In-product messaging (trust and privacy)

- Analyze page: "Describe your workload. Enter the numbers yourself or write it
  out in plain English. Either way you get the same report."
- Report: "Estimate notes" list what was skipped, "Assumptions" lists every
  modelling assumption, and an "About this report" section restates the
  workload that was analysed. A company name typed into a plain-English
  description is not stored or shown.
- Lead form: "Email me this report. We will send you a link to this report." The
  form appears only after the report is shown, and only in the browser that
  created it. The emailed link opens a read-only public view.

## Copy that does not match the product (fix before launch)

- **"every major provider"** (hero) and **"five providers"** (features): the
  catalogue has six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek,
  Groq).
- **"applies each provider's real batch discount"** and the **"50% batch
  discount"** stat: no batch multiplier is configured, so reports skip batch
  savings. The wording promises something the engine does not do yet.
- **"10x cheaper cached input on most providers"**: the configured read prices
  are about 3% to 10% of the input price (roughly 10x to 30x cheaper), but
  only OpenAI and Anthropic have cache-write prices, so caching is calculated
  for those two.
- The hero subheadline is 28 words; the brief's limit is 25.
- No FAQ, no social-proof block and no Open Graph image exist on the site.

## Proposed additions (not live)

### Shorter subheadline (21 words)

Describe your workload in plain English. TokenTrim prices it across six providers
and shows the cheaper model, caching and batch savings.

(Only accurate once batch pricing is configured; until then drop "and batch".)

### Social proof block, mocked

> **Mocked example, not a real customer.** "I pasted our support-bot numbers
> and saw where the money was going in under a minute." (placeholder)

Replace with real quotes from `CUSTOMER_CONVERSATIONS.md` once they exist. Do
not publish the mocked block without the label.

### FAQ (proposed text, consistent with the current implementation)

**Is my data stored?** The workload numbers you submit (provider, model, volume,
token sizes, task, quality, shares) and the calculated result are stored so the
report has a link. If you describe your workload in plain English, that text is
sent to Groq to extract the numbers; TokenTrim stores only the extracted numbers,
not your text, so a company name you type is not saved or shown. Your email,
company, role and spend band are stored only if you submit the lead form. Groq's
and Resend's own retention policies were not reviewed.

**How accurate is this?** It is an estimate, not a quote. Costs use per-token
list prices recorded in TokenTrim's configuration (last recorded 2026-12-18) and
the assumptions listed on every report. Model suggestions come from a configured
list per task, not from testing your prompts, so evaluate any model on your own
data before switching. Batch pricing is not yet included.

**Do I need an account?** No. You only enter an email if you want the report
link sent to you.

**Who can see my report link?** Anyone who has the link can open a read-only
view. The view shows models, volumes and savings, and never your email or
company.

**Does TokenTrim change my setup or see my prompts?** No. It never connects to
your LLM accounts and does not receive your prompts or usage data.

**What does it cost?** The tool is free.
