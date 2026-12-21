import { WaterfallChart } from "@/components/charts/waterfall-chart";
import { cn } from "@/utils/cn";
import type { PublicReport, SavingsBreakdown as Breakdown } from "@/types/api";
import { usdOrDash } from "./format";
import { formatUsdExact } from "@/utils/format";

const LEVERS: { key: keyof Breakdown; label: string; description: string }[] = [
  {
    key: "modelDowngradeSavings",
    label: "Model downgrade",
    description: "Move workloads to a cheaper model from the same quality tier where it is good enough for the task.",
  },
  {
    key: "cachingSavings",
    label: "Prompt caching",
    description: "Reuse repeated prompt prefixes (system prompts, shared context) at the discounted cache-read rate.",
  },
  {
    key: "batchSavings",
    label: "Batch processing",
    description: "Run non-urgent requests through the provider's batch API for a discount in exchange for slower turnaround.",
  },
  {
    key: "routingSavings",
    label: "Model routing",
    description: "Send simpler requests to a lower-cost model and keep the harder ones on your current model.",
  },
  {
    key: "committedCapacitySavings",
    label: "Committed capacity",
    description: "Discount from committing to a fixed spend or capacity level, applied to what remains after the other levers.",
  },
];

export function SavingsBreakdown({ summary, breakdown }: { summary: PublicReport["summary"]; breakdown: Breakdown | null }) {
  const { currentMonthlyCost, optimizedMonthlyCost } = summary;
  const levers = breakdown ? LEVERS.map((l) => ({ ...l, amount: breakdown[l.key] })) : [];
  const max = Math.max(...levers.map((l) => l.amount), 1);

  const steps =
    currentMonthlyCost !== null && optimizedMonthlyCost !== null
      ? [
          { label: "Current", amount: currentMonthlyCost, kind: "total" as const },
          ...levers.filter((l) => l.amount > 0).map((l) => ({ label: l.label, amount: l.amount, kind: "saving" as const })),
          { label: "Optimized", amount: optimizedMonthlyCost, kind: "total" as const },
        ]
      : null;

  return (
    <div className="space-y-5">
      {steps ? (
        <div className="rounded-panel border border-rule bg-surface p-4 sm:p-6">
          <WaterfallChart steps={steps} />
        </div>
      ) : null}

      {breakdown ? (
        <div className="rounded-panel border border-rule bg-surface p-5 sm:p-6">
          <h3 className="text-[15px] font-semibold text-ink">Savings by lever</h3>
          <ul className="mt-5 space-y-4">
            {levers.map((l) => (
              <li key={l.key}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className={l.amount > 0 ? "text-ink" : "text-ink-3"}>{l.label}</span>
                  <span className={cn("num font-mono", l.amount > 0 ? "text-trim-ink" : "text-ink-3")}>
                    {l.amount > 0 ? `−${formatUsdExact(l.amount)}` : "—"}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
                  <div
                    className="h-full origin-left rounded-full bg-trim"
                    style={{ width: `${(l.amount / max) * 100}%`, animation: "sweep 600ms var(--ease-out-quart) both" }}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-3">{l.description}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-baseline justify-between border-t border-rule pt-4">
            <span className="text-sm font-medium text-ink">Monthly savings</span>
            <span className="num font-mono text-xl font-semibold text-trim-ink">{usdOrDash(summary.monthlySavings)}</span>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-3">The API returned no savings breakdown for this report.</p>
      )}
    </div>
  );
}
