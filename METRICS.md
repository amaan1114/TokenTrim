# Metrics

TokenTrim is a lead-generation tool that people use a few times a year, so daily
active users is the wrong measure. The first section is the core definition
asked for by the assignment. The second is the full catalogue.

**What is collected today.** The database stores every report (`reports`:
`created_at`, `current_monthly_cost`, `optimized_monthly_cost`,
`monthly_savings`, `annual_savings`, the workload and the engine result) and every
lead (`leads`: `report_id`, `email`, `company`, `role`, `spend_band`,
`created_at`). The API prints a log line per response and per error to the
console. There is no analytics tool, event tracking, page-view counter or
dashboard. Anything not derivable from those tables is **proposed**.

## Core metrics

**North Star: qualified leads per week.** A lead whose report shows savings of at
least $1,000/month (the brief's threshold for a Meterline conversation). It
measures the thing Meterline wants (people with large, inefficient workloads who
left contact details) and combines reach, trust and value. It can be computed
today:

```sql
SELECT date_trunc('week', l.created_at) AS week, count(*) AS qualified_leads
FROM leads l JOIN reports r ON r.id = l.report_id
WHERE r.monthly_savings >= 1000
GROUP BY 1 ORDER BY 1;
```

**Three input metrics**

1. **Report completion rate:** reports created divided by `/analyze` visits.
   Shows whether the input is easy enough. (Needs page-view data.)
2. **Report-to-lead rate:** leads divided by reports. Shows whether the result is
   trusted and the email ask is right. (Derivable now.)
3. **Share of reports with savings of at least $1,000/month:** shows whether the
   tool attracts the right users. (Derivable now.)

**Instrument first:** `/analyze` page views, report-creation failures, and
report views on `/shared/<id>` versus `/reports/<id>`. These are the three gaps
that stop the funnel being measured end to end.

**Change-direction numbers (hypothesis, to be tuned):** after the first 500
reports, if fewer than 3% become leads, or fewer than 5% show savings of at
least $1,000/month, the audience or the offer is wrong and the next step is
customer interviews, not more features. If more than 15% of extractions fail,
fix intake before anything else.

## Full catalogue

Status: **Derivable** means it can be computed from existing tables; **Logs**
means it exists only as unstructured console output; **Proposed** means new
instrumentation is needed.

| Metric | Definition and calculation | Why it matters | Data source | Status |
| --- | --- | --- | --- | --- |
| Workload submissions | Calls to `POST /api/reports` (accepted or rejected). Count requests. | Top-of-funnel demand | Request logs, or a new counter | Logs |
| Successful report generation | Rows in `reports`; success rate is rows divided by submissions | Core reliability | `reports.created_at` | Derivable (count); rate Proposed |
| Report generation failures | Submissions returning 4xx or 5xx, split by 400 (bad input, unsupported model) and 500 | Finds broken inputs and engine errors | `globalErrorHandler` log lines | Logs |
| Natural-language extraction success rate | Extraction calls returning 200 divided by all calls. Split failures into 502 (invalid output) and 500/503 | Judges the one AI feature and its fallback use | Extract endpoint logs; needs a counter | Proposed |
| Optimization recommendation rate | Share of reports where `recommended.model` differs from `current.model` | Shows how often the engine finds a model switch | `reports.results->'recommendations'` | Derivable |
| Lever contribution | Average of each `breakdown` field divided by total savings, per lever | Shows which levers matter (today only downgrade and committed capacity are active) | `reports.results->'breakdown'` | Derivable |
| Estimated monthly savings | Median and mean of `monthly_savings`, plus the share at or above $1,000 and below $50 | Headline value and lead quality | `reports.monthly_savings` | Derivable |
| Public report views | Loads of `GET /api/reports/:publicId`, split by the page (`/shared` vs `/reports`) | Measures the share loop | Not stored | Proposed |
| Lead conversion rate | Leads divided by reports (and by distinct reports with a lead) | Trust in the result and fit of the email ask | `leads`, `reports` | Derivable |
| Qualified lead rate | Leads with report savings of at least $1,000/month divided by leads | Sales potential | `leads` join `reports` | Derivable |
| Email delivery success rate | Resend sends accepted divided by attempts; also bounces | A lead who never gets the link is lost. Today a failed send returns 500 and leaves no record | `shareReportByEmail` result; needs a delivery-status field or Resend webhooks | Proposed |
| API error rate | 5xx responses divided by all responses, per route | Overall health | Request logs | Logs |
| Application performance | p50 and p95 latency of `POST /api/reports`, extraction and `GET /api/reports/:publicId`; web Core Web Vitals and Lighthouse scores | The brief asks for Lighthouse mobile scores (Performance 85, Accessibility 90, Best Practices 90) that have not been measured | Request timing, Vercel analytics, Lighthouse runs | Proposed |
| LLM cost | Groq spend per day and per successful extraction | The brief requires a $5/day cap, which is not enforced | Groq usage, token counts from responses | Proposed |

Notes:

- The API records no user, IP or session identifier, which also limits unique-user
  counts. If any is added, review the privacy statement in `LANDING_COPY.md`.
