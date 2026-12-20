"use client";

import { cn } from "@/utils/cn";

interface SliderProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  "aria-describedby"?: string;
}

/** Native range input with a filled track, so keyboard and touch behaviour stay native. */
export function Slider({ id, value, onChange, min = 0, max = 100, step = 5, ...rest }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-4">
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={rest["aria-describedby"]}
        className={cn(
          "h-6 w-full cursor-pointer appearance-none bg-transparent",
          "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full",
          "[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none",
          "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink",
          "[&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-sm",
          "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-transparent",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-surface",
        )}
        style={{
          background: `linear-gradient(to right, var(--color-trim) ${pct}%, var(--color-rule) ${pct}%) center / 100% 6px no-repeat`,
        }}
      />
      <output htmlFor={id} className="num w-12 shrink-0 text-right text-sm font-medium text-ink">
        {value}%
      </output>
    </div>
  );
}
