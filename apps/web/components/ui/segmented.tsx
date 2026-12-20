"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "@/utils/cn";

interface Option<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Option<T>[];
  label: string;
  className?: string;
}

export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
  const group = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex rounded-[10px] border border-rule bg-sunken p-1", className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex h-9 items-center gap-2 rounded-[7px] px-3.5 text-sm font-medium transition-colors duration-150",
              "active:scale-[0.97]",
              active ? "text-ink" : "text-ink-3 hover:text-ink-2",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`seg-${group}`}
                transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                className="absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgb(20_23_26/0.08),0_0_0_1px_var(--color-rule)]"
              />
            ) : null}
            <span className="relative flex items-center gap-2 [&_svg]:size-4">
              {o.icon}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
