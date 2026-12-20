"use client";

import { FileText, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import type { Workload } from "@/types/api";
import { AnalysisLoader, type AnalysisSource } from "./analysis-loader";
import { NaturalLanguageInput } from "./nl-input";
import { WorkloadForm } from "./workload-form";

type Mode = "form" | "text";

export function AnalyzeFlow() {
  const [mode, setMode] = useState<Mode>("form");
  const [source, setSource] = useState<AnalysisSource | null>(null);

  if (source) {
    return <AnalysisLoader source={source} onCancel={() => setSource(null)} />;
  }

  return (
    <div>
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          Describe your workload
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-ink-2">
          Enter the numbers yourself or write it out in plain English. Either way you get the same report.
        </p>
      </div>

      <div className="mb-10">
        <Segmented<Mode>
          label="Input method"
          value={mode}
          onChange={setMode}
          options={[
            { value: "form", label: "Structured form", icon: <FileText /> },
            { value: "text", label: "Describe in English", icon: <MessageSquareText /> },
          ]}
        />
      </div>

      {mode === "form" ? (
        <WorkloadForm onSubmit={(workload: Workload) => setSource({ kind: "form", workload })} />
      ) : (
        <NaturalLanguageInput onSubmit={(text) => setSource({ kind: "text", text })} />
      )}
    </div>
  );
}
