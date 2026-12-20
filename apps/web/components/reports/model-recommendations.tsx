import { ModelCostChart } from "@/components/charts/model-cost-chart";
import { Badge } from "@/components/ui/badge";
import { formatPercent } from "@/utils/format";
import type { Recommendation } from "@/types/api";
import { usdOrDash } from "./format";

interface Names {
  model: (id: string) => string;
  provider: (id: string) => string;
}

export function ModelRecommendations({ recommendations, names }: { recommendations: Recommendation[]; names: Names }) {
  if (recommendations.length === 0) {
    return (
      <div className="rounded-panel border border-dashed border-rule-strong bg-surface/60 p-8 text-center">
        <p className="text-[15px] font-medium text-ink">No model recommendations in this report</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {recommendations.map((r) => {
        const rows = [
          { name: names.model(r.current.model), cost: r.current.monthlyCost, current: true },
          { name: names.model(r.recommended.model), cost: r.recommended.monthlyCost, current: false },
          ...r.alternatives.map((a) => ({ name: names.model(a.model), cost: a.monthlyCost, current: false })),
        ].filter((row, i, all) => all.findIndex((x) => x.name === row.name) === i);

        return (
          <article key={r.workloadIndex} className="overflow-hidden rounded-panel border border-rule bg-surface">
            <div className="grid gap-4 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-semibold tracking-[-0.01em] text-ink">
                    {names.model(r.current.model)} <span className="text-ink-3">→</span> {names.model(r.recommended.model)}
                  </h3>
                  <Badge tone="trim">{r.recommended.qualityTier}</Badge>
                </div>
                <p className="mt-1 text-[13px] text-ink-3">
                  {names.provider(r.current.provider)} → {names.provider(r.recommended.provider)} ·{" "}
                  {r.taskType.replace(/_/g, " ")} · {r.qualityRequirement.replace(/_/g, " ")}
                </p>
              </div>
              <dl className="flex gap-8 md:text-right">
                <div>
                  <dt className="text-xs text-ink-3">Today</dt>
                  <dd className="num font-mono text-lg font-semibold text-ink-2">{usdOrDash(r.current.monthlyCost)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">Recommended</dt>
                  <dd className="num font-mono text-lg font-semibold text-ink">{usdOrDash(r.recommended.monthlyCost)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">Saves</dt>
                  <dd className="num font-mono text-lg font-semibold text-trim-ink">
                    {usdOrDash(r.savings.monthly)}
                    <span className="ml-1.5 text-[13px] font-medium">{formatPercent(r.savings.percentage)}</span>
                  </dd>
                </div>
              </dl>
            </div>

            {r.reasoning ? (
              <p className="border-t border-rule px-5 py-4 text-sm leading-relaxed text-ink-2 sm:px-6">{r.reasoning}</p>
            ) : null}

            {rows.length > 1 ? (
              <div className="border-t border-rule px-5 py-5 sm:px-6">
                <p className="mb-3 text-[13px] font-medium text-ink">Monthly cost by model</p>
                <ModelCostChart rows={rows} />
              </div>
            ) : null}

            {r.alternatives.length > 0 ? (
              <div className="border-t border-rule">
                <p className="px-5 pb-1 pt-5 text-[13px] font-medium text-ink sm:px-6">Alternatives</p>
                <ul className="divide-y divide-rule">
                  {r.alternatives.map((a) => (
                    <li key={`${a.provider}-${a.model}`} className="px-5 py-4 sm:px-6">
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-ink">{names.model(a.model)}</span>
                          <span className="text-[13px] text-ink-3">{names.provider(a.provider)}</span>
                          <Badge>{a.qualityTier}</Badge>
                        </div>
                        <span className="num font-mono text-sm text-ink">{usdOrDash(a.monthlyCost)}</span>
                      </div>
                      {a.tradeoff ? <p className="mt-1.5 text-[13px] leading-relaxed text-ink-3">{a.tradeoff}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
