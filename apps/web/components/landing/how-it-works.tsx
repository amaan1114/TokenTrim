import { FileInput, Gauge, ListChecks } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "./section";

const steps = [
  {
    icon: FileInput,
    title: "Describe your workload",
    body: "Fill in a short form or just write it out in plain English: volume, token sizes, task and the quality you need.",
    detail: "Form or free text",
  },
  {
    icon: Gauge,
    title: "We run the analysis",
    body: "TokenTrim prices your current setup, screens alternative models against your quality bar, then layers on caching and batching in order.",
    detail: "Model → cache → batch",
  },
  {
    icon: ListChecks,
    title: "Get a report you can act on",
    body: "See the new monthly cost, each recommendation with its trade-offs, and every assumption behind the numbers.",
    detail: "Shareable link",
  },
];

export function HowItWorks() {
  return (
    <Section
      id="how-it-works"
      eyebrow="How it works"
      title="From a description to a plan in three steps"
      tone="sunken"
    >
      <ol className="relative grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title}>
            <Reveal delay={i * 0.08} className="h-full">
              <div className="relative flex h-full flex-col rounded-panel border border-rule bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-control border border-rule bg-paper text-ink">
                    <s.icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="num font-mono text-xs text-ink-3">Step {i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-[-0.015em] text-ink">{s.title}</h3>
                <p className="mb-5 mt-2 text-[15px] leading-relaxed text-ink-2">{s.body}</p>
                <p className="mt-auto border-t border-rule pt-4 font-mono text-xs text-ink-3 [margin-top:auto]">{s.detail}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
