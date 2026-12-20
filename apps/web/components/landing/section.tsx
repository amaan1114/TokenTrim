import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/utils/cn";

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
  className,
  tone = "paper",
}: {
  id?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "paper" | "sunken";
}) {
  return (
    <section
      id={id}
      className={cn("border-b border-rule py-20 sm:py-28", tone === "sunken" && "bg-sunken/60", className)}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.1em] text-trim">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[2.5rem] sm:leading-[1.1]">
            {title}
          </h2>
          {lead ? <p className="mt-4 text-[17px] leading-relaxed text-ink-2">{lead}</p> : null}
        </Reveal>
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}
