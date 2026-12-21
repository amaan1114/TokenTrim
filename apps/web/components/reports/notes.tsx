import { Info, MinusCircle } from "lucide-react";

function NoteList({
  title,
  items,
  icon: Icon,
  tone,
}: {
  title: string;
  items: string[];
  icon: typeof Info;
  tone: string;
}) {
  return (
    <div className="rounded-panel border border-rule bg-surface p-5 sm:p-6">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-ink-2">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <Icon className={`mt-0.5 size-4 shrink-0 ${tone}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkippedOptimizations({ items }: { items: string[] }) {
  const cleaned = [...new Set(items.map((item) => item.replace(/^Workload \d+:\s*/i, "")))].map(
    (item) => item.charAt(0).toUpperCase() + item.slice(1),
  );
  return <NoteList title="Optimizations not applied" items={cleaned} icon={MinusCircle} tone="text-ink-3" />;
}

export function ModelCoverage() {
  return (
    <div className="rounded-panel border border-rule bg-surface p-5 sm:p-6">
      <h3 className="text-[15px] font-semibold text-ink">Model coverage</h3>
      <p className="mt-4 flex gap-3 text-[14px] leading-relaxed text-ink-2">
        <Info className="mt-0.5 size-4 shrink-0 text-ink-3" />
        Some models couldn&apos;t be compared because their pricing or details aren&apos;t available yet. No action is needed; this estimate uses only verified information.
      </p>
    </div>
  );
}

export function Assumptions({ items }: { items: string[] }) {
  return (
    <div className="rounded-panel border border-rule bg-surface p-5 sm:p-6">
      <ul className="space-y-3 text-[14px] leading-relaxed text-ink-2">
        {items.map((a) => (
          <li key={a} className="flex gap-3">
            <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-ink-3" />
            {a}
          </li>
        ))}
      </ul>
    </div>
  );
}
