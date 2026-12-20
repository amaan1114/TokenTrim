export function FormSection({
  index,
  title,
  description,
  children,
}: {
  index: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="grid gap-6 border-t border-rule py-8 first:border-t-0 first:pt-0 md:grid-cols-[13rem_1fr] md:gap-10">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden>
        <p className="num font-mono text-xs text-ink-3">{index}</p>
        <h3 className="mt-1 text-[15px] font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-3">{description}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
