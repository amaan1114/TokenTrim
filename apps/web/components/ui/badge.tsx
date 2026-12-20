import { cn } from "@/utils/cn";

type Tone = "neutral" | "trim" | "toll" | "alarm";
const tones: Record<Tone, string> = {
  neutral: "bg-sunken text-ink-2 border-rule",
  trim: "bg-trim-soft text-trim-ink border-trim/20",
  toll: "bg-toll-soft text-toll border-toll/20",
  alarm: "bg-alarm-soft text-alarm border-alarm/20",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full border px-2 text-[11px] font-medium leading-none whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
