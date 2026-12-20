import { Badge } from "@/components/ui/badge";

/** A static illustration of the report. Numbers are examples, not live data. */
const STEPS = [
  { label: "Model downgrade", amount: 2160, pct: 100 },
  { label: "Prompt caching", amount: 2193, pct: 100 },
  { label: "Batch processing", amount: 640, pct: 30 },
];

export function ReportPreview() {
  return (
    <div className="rounded-panel border border-rule bg-surface shadow-lift" aria-label="Illustration of an optimization report">
      <div className="flex items-center justify-between border-b border-rule px-5 py-3.5">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-ink">Optimization report</p>
          <p className="num mt-0.5 text-xs text-ink-3">120,000 requests / month</p>
        </div>
        <Badge tone="neutral">Example</Badge>
      </div>

      <div className="px-5 pb-1 pt-6">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Monthly spend</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="num font-mono text-2xl text-ink-3 line-through decoration-ink-3/50 sm:text-3xl">$8,640</span>
          <span className="num font-mono text-4xl font-semibold tracking-tight text-ink sm:text-5xl">$3,647</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Badge tone="trim">−58%</Badge>
          <span className="num text-sm text-trim-ink">$4,993 saved every month</span>
        </div>
      </div>

      <ul className="mt-6 space-y-3.5 border-t border-rule px-5 py-5">
        {STEPS.map((s, i) => (
          <li key={s.label}>
            <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
              <span className="text-ink-2">{s.label}</span>
              <span className="num font-mono text-ink">−${s.amount.toLocaleString("en-US")}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-sunken">
              <div
                className="h-full origin-left rounded-full bg-trim"
                style={{ width: `${s.pct}%`, animation: `sweep 700ms var(--ease-out-quart) ${300 + i * 140}ms both` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
