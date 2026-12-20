import { AnimatedNumber } from "@/components/ui/animated-number";
import { formatUsd } from "@/utils/format";
import type { PublicReport } from "@/types/api";
import { pctOrDash, usdOrDash } from "./format";

const usd = (n: number) => formatUsd(Math.round(n));

export function ExecutiveSummary({ summary }: { summary: PublicReport["summary"] }) {
  const { currentMonthlyCost, optimizedMonthlyCost, monthlySavings, annualSavings, savingsPercentage } = summary;
  const hasSavings = monthlySavings !== null && monthlySavings > 0;
  const share =
    currentMonthlyCost && optimizedMonthlyCost !== null ? Math.min(100, (optimizedMonthlyCost / currentMonthlyCost) * 100) : null;

  return (
    <div className="overflow-hidden rounded-panel border border-rule bg-surface">
      <div className="grid md:grid-cols-[1.35fr_1fr]">
        <div className="border-b border-rule p-6 sm:p-8 md:border-b-0 md:border-r">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Monthly savings</p>
          <p className="num mt-3 font-mono text-5xl font-semibold tracking-[-0.04em] text-trim-ink sm:text-6xl">
            {monthlySavings === null ? (
              "—"
            ) : hasSavings ? (
              <>
                <span aria-hidden>−</span>
                <AnimatedNumber value={monthlySavings} format={usd} />
              </>
            ) : (
              formatUsd(monthlySavings)
            )}
          </p>
          <p className="num mt-4 text-[15px] text-ink-2">
            Annual savings <span className="font-mono font-medium text-ink">{usdOrDash(annualSavings)}</span>
          </p>
          {share !== null ? (
            <>
              <div className="mt-6 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden>
                <div
                  className="h-full origin-left rounded-full bg-trim"
                  style={{ width: `${share}%`, animation: "sweep 800ms var(--ease-out-quart) 150ms both" }}
                />
              </div>
              <div className="mt-2 flex justify-between text-xs text-ink-3">
                <span>Optimized {usdOrDash(optimizedMonthlyCost)}</span>
                <span>Today {usdOrDash(currentMonthlyCost)}</span>
              </div>
            </>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 md:grid-cols-1 md:grid-rows-3">
          <Metric label="Current monthly cost" value={usdOrDash(currentMonthlyCost)} border />
          <Metric label="Optimized monthly cost" value={usdOrDash(optimizedMonthlyCost)} border />
          <Metric
            label="Savings percentage"
            value={pctOrDash(savingsPercentage)}
            className="col-span-2 border-t border-rule md:col-span-1 md:border-t"
          />
        </dl>
      </div>
    </div>
  );
}

function Metric({ label, value, border, className }: { label: string; value: string; border?: boolean; className?: string }) {
  return (
    <div
      className={`flex flex-col justify-center p-5 sm:px-8 ${border ? "border-r border-rule md:border-r-0 md:border-b" : ""} ${className ?? ""}`}
    >
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="num mt-1 font-mono text-2xl font-semibold tracking-tight text-ink">{value}</dd>
    </div>
  );
}
