import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/utils/cn";
import { Section } from "./section";

function CostBars() {
  return (
    <div className="space-y-2" aria-hidden>
      {[["Input", 62, "bg-chart-input"], ["Output", 38, "bg-chart-output"]].map(([l, w, c]) => (
        <div key={l as string} className="flex items-center gap-3 text-xs text-ink-3">
          <span className="w-10">{l}</span>
          <div className="h-2 flex-1 rounded-full bg-sunken">
            <div className={cn("h-full rounded-full", c as string)} style={{ width: `${w}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
function ModelBars() {
  const rows = [["Current", 100, "bg-chart-current"], ["Option A", 41, "bg-trim"], ["Option B", 18, "bg-trim"]];
  return (
    <div className="space-y-2" aria-hidden>
      {rows.map(([l, w, c]) => (
        <div key={l as string} className="flex items-center gap-3 text-xs text-ink-3">
          <span className="w-14">{l}</span>
          <div className="h-2 flex-1 rounded-full bg-sunken">
            <div className={cn("h-full rounded-full", c as string)} style={{ width: `${w}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
function CacheBlocks() {
  return (
    <div className="flex gap-1" aria-hidden>
      {Array.from({ length: 16 }).map((_, i) => (
        <span key={i} className={cn("h-7 flex-1 rounded-[3px]", i < 10 ? "bg-trim/80" : "bg-chart-current/50")} />
      ))}
    </div>
  );
}
function BatchDots() {
  return (
    <div className="grid grid-cols-12 gap-1.5" aria-hidden>
      {Array.from({ length: 36 }).map((_, i) => (
        <span key={i} className={cn("aspect-square rounded-full", i % 3 === 0 ? "bg-chart-current/60" : "bg-trim/70")} />
      ))}
    </div>
  );
}
function Projection() {
  return (
    <div className="flex items-end gap-6" aria-hidden>
      <div>
        <p className="text-xs text-ink-3">Monthly</p>
        <p className="num font-mono text-2xl font-semibold text-trim-ink">$14,820</p>
      </div>
      <div>
        <p className="text-xs text-ink-3">Annual</p>
        <p className="num font-mono text-2xl font-semibold text-ink">$177,840</p>
      </div>
    </div>
  );
}

const features = [
  { title: "Cost analysis", body: "A line-by-line view of what your workload costs today, split by input and output tokens.", visual: <CostBars />, span: "md:col-span-3" },
  { title: "Model comparison", body: "Alternatives from five providers, filtered to your task and quality bar, each priced against your own volume.", visual: <ModelBars />, span: "md:col-span-3" },
  { title: "Prompt caching opportunities", body: "Finds the repeated prefix in your prompts and prices cache reads and writes explicitly.", visual: <CacheBlocks />, span: "md:col-span-2" },
  { title: "Batch processing opportunities", body: "Flags work that can wait and applies each provider's real batch discount.", visual: <BatchDots />, span: "md:col-span-2" },
  { title: "Savings projections", body: "Monthly and annual figures, with each lever shown separately so you can sequence the work.", visual: <Projection />, span: "md:col-span-2" },
];

export function Features() {
  return (
    <Section
      id="features"
      eyebrow="Features"
      title="Everything needed to decide what to change first"
      lead="Each report shows the saving, the reasoning and the trade-off for every recommendation, so you are not asked to take a number on faith."
    >
      <div className="grid gap-5 md:grid-cols-6">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.06} className={cn("h-full", f.span)}>
            <article className="flex h-full flex-col justify-between gap-8 rounded-panel border border-rule bg-surface p-6">
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.015em] text-ink">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{f.body}</p>
              </div>
              {f.visual}
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
