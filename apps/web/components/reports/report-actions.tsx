"use client";

import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function ReportActions() {
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <ButtonLink href="/analyze" size="sm">
        <Plus />
        New analysis
      </ButtonLink>
    </div>
  );
}

export function ReportFooterActions() {
  return (
    <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-panel border border-rule bg-surface p-6 sm:flex-row sm:items-center print:hidden">
      <div>
        <p className="text-[15px] font-semibold text-ink">Want to test another scenario?</p>
        <p className="mt-0.5 text-sm text-ink-3">
          Change the model, volume or quality bar and compare the new report against this one.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/analyze">
          <Plus />
          Start another analysis
        </ButtonLink>
      </div>
    </div>
  );
}
