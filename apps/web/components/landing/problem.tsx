import { Reveal } from "@/components/ui/reveal";
import { Section } from "./section";

const rows = [
  {
    n: "01",
    title: "The default model is rarely the right one",
    body: "Teams pick a flagship model during the prototype and never revisit it. Per million input tokens, GPT-6.3 Astra lists at $8 and GPT-6 Luna at $0.10. Plenty of production tasks do not need the difference.",
    stat: "80×",
    statLabel: "price gap between flagship and small tiers",
  },
  {
    n: "02",
    title: "The same tokens are paid for over and over",
    body: "System prompts, policy text, schemas and tool definitions repeat on every request. Without prompt caching you re-buy them at full price, millions of times a month.",
    stat: "10×",
    statLabel: "cheaper cached input on most providers",
  },
  {
    n: "03",
    title: "Nothing is sorted by urgency",
    body: "Backfills, nightly enrichment and bulk extraction run through the same real-time endpoint as live chat. Providers discount asynchronous work, but only if you split it out.",
    stat: "50%",
    statLabel: "typical batch discount where offered",
  },
];

export function Problem() {
  return (
    <Section
      id="problem"
      eyebrow="The problem"
      title="LLM spend grows quietly, then all at once"
      lead="Usage scales with every user and every feature. The bill rarely tells you which of three common inefficiencies is responsible."
    >
      <ol className="divide-y divide-rule border-y border-rule">
        {rows.map((r, i) => (
          <li key={r.n}>
            <Reveal delay={i * 0.06}>
              <div className="grid gap-6 py-9 md:grid-cols-[4rem_1.3fr_1fr] md:items-start md:gap-10">
                <span className="num font-mono text-sm text-ink-3">{r.n}</span>
                <div>
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">{r.title}</h3>
                  <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-2">{r.body}</p>
                </div>
                <div className="md:text-right">
                  <p className="num font-mono text-4xl font-semibold tracking-tight text-ink">{r.stat}</p>
                  <p className="mt-1 text-[13px] text-ink-3 md:ml-auto md:max-w-[15rem]">{r.statLabel}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
