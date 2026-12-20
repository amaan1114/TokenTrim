import { cn } from "@/utils/cn";

/** A ledger line with its figure struck down: the product's one mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)} fill="none">
      <rect x="1" y="1" width="22" height="22" rx="6" fill="var(--color-ink)" />
      <path d="M6 8h12" stroke="var(--color-paper)" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 12h8" stroke="var(--color-paper)" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M6 16h4.5" stroke="var(--color-trim)" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 17.5 18 12.5" stroke="var(--color-trim)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">TokenTrim</span>
    </span>
  );
}
