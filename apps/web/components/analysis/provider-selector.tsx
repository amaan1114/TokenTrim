"use client";

import { cn } from "@/utils/cn";
import type { CatalogProvider } from "@/types/api";

interface Props {
  providers: CatalogProvider[];
  value: string;
  onChange: (value: string) => void;
}

export function ProviderSelector({ providers, value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Provider" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {providers.map((p) => {
        const active = p.id === value;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(p.id)}
            className={cn(
              "h-11 rounded-control border px-3 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]",
              active
                ? "border-ink bg-ink text-paper"
                : "border-rule-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink",
            )}
          >
            {p.name}
          </button>
        );
      })}
    </div>
  );
}
