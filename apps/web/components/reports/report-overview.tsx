import { formatInt } from "@/utils/format";
import type { PublicReport, Workload } from "@/types/api";

const TASK_LABELS: Record<Workload["taskType"], string> = {
  chat: "chat and conversational",
  classification_extraction: "classification and data extraction",
  summarization: "summarization",
  code_generation: "code generation",
  rag_qa: "retrieval-augmented question answering",
  agentic: "agentic",
};

const QUALITY_LABELS: Record<Workload["qualityRequirement"], string> = {
  must_stay_frontier: "frontier-level quality, so only top-tier models are considered",
  good_enough: "good-enough quality, so mid-tier models are considered",
  cheapest_that_works: "the lowest cost that still works, so small models are considered",
};

const percent = (share: number) => `${Math.round(share * 100)}%`;

type Names = { model: (id: string) => string; provider: (id: string) => string };

/** Plain-language description of what the report covers, built only from the structured workload. */
export function ReportOverview({ workloads, names }: { workloads: PublicReport["workloads"]; names: Names }) {
  if (workloads.length === 0) return null;

  return (
    <div className="space-y-4 rounded-panel border border-rule bg-surface p-5 sm:p-6">
      <p className="text-[15px] leading-relaxed text-ink-2">
        This report estimates how much you could save on LLM spend and which models could replace the one you use today.
        It compares your current monthly cost with an optimized setup, using the workload below.
      </p>
      {workloads.map((w, i) => (
        <div key={i} className="rounded-control border border-rule bg-paper p-4">
          {workloads.length > 1 ? (
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Workload {i + 1}</p>
          ) : null}
          <p className="text-[15px] leading-relaxed text-ink">
            A {TASK_LABELS[w.taskType]} workload on{" "}
            <strong className="font-semibold">{names.model(w.model)}</strong> ({names.provider(w.provider)}),
            handling <span className="num font-mono">{formatInt(w.requestsPerMonth)}</span> requests a month.
          </p>
          <ul className="mt-3 space-y-1.5 text-[13px] text-ink-2">
            <Item>
              Each request uses about <span className="num font-mono">{formatInt(w.avgInputTokens)}</span> input and{" "}
              <span className="num font-mono">{formatInt(w.avgOutputTokens)}</span> output tokens.
            </Item>
            <Item>Quality needed: {QUALITY_LABELS[w.qualityRequirement]}.</Item>
            <Item>
              <span className="num font-mono">{percent(w.cacheablePrefixShare)}</span> of the prompt can be cached and{" "}
              <span className="num font-mono">{percent(w.batchEligibleShare)}</span> of requests can run as batch jobs.
            </Item>
          </ul>
        </div>
      ))}
    </div>
  );
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-trim" />
      <span>{children}</span>
    </li>
  );
}
