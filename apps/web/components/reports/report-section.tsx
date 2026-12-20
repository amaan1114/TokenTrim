import { cn } from "@/utils/cn";

export function ReportSection({
  id,
  index,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  index: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("border-t border-rule pt-10", className)}>
      <header className="mb-7 max-w-2xl">
        <p className="num font-mono text-xs text-ink-3">{index}</p>
        <h2 id={id ? `${id}-title` : undefined} className="mt-1 text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
          {title}
        </h2>
        {description ? <p className="mt-1.5 text-[15px] text-ink-2">{description}</p> : null}
      </header>
      {children}
    </section>
  );
}
