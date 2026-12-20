import type { Metadata } from "next";
import { AnalyzeFlow } from "@/components/analysis/analyze-flow";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Analyze your workload",
  description: "Enter your LLM usage or describe it in plain English to generate an optimization report.",
};

export default function AnalyzePage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <AnalyzeFlow />
      </main>
    </>
  );
}
