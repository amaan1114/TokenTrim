"use client";

import { forwardRef } from "react";
import { Select } from "@/components/ui/select";
import type { CatalogModel } from "@/types/api";

interface Props extends React.SelectHTMLAttributes<HTMLSelectElement> {
  models: CatalogModel[];
}

const TIER_LABEL = { flagship: "Flagship", mid: "Mid-tier", small: "Small" } as const;

export const ModelSelector = forwardRef<HTMLSelectElement, Props>(function ModelSelector(
  { models, ...props },
  ref,
) {
  return (
    <Select ref={ref} {...props}>
      {models.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name} · {TIER_LABEL[m.tier] ?? m.tier}
        </option>
      ))}
    </Select>
  );
});
