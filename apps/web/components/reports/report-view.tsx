"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/utils/errors";
import { getReport } from "@/lib/api/reports";
import type { PublicReport } from "@/types/api";
import { Badge } from "@/components/ui/badge";
import { useModelCatalog } from "@/hooks/use-model-catalog";
import { recallReportId } from "@/utils/report-ids";
import { ExecutiveSummary } from "./executive-summary";
import { LeadCapture } from "./lead-capture";
import { ModelRecommendations } from "./model-recommendations";
import { Assumptions, ModelCoverage, SkippedOptimizations } from "./notes";
import { ReportActions, ReportFooterActions } from "./report-actions";
import { ReportSection } from "./report-section";
import { ReportError, ReportNotFound, ReportSkeleton } from "./report-states";
import { SavingsBreakdown } from "./savings-breakdown";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "missing" }
  | { status: "ready"; report: PublicReport };

export function ReportView({ publicId }: { publicId: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [reportId, setReportId] = useState<string | null>(null);
  const { modelName, providerName } = useModelCatalog();

  useEffect(() => {
    let cancelled = false;
    getReport(publicId)
      .then((report: PublicReport) => !cancelled && setState({ status: "ready", report }))
      .catch((e: Error & { status?: number }) => {
        if (cancelled) return;
        setState(e.status === 404 ? { status: "missing" } : { status: "error", message: errorMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [publicId, attempt]);

  useEffect(() => {
    setReportId(recallReportId(publicId));
  }, [publicId]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  if (state.status === "loading") return <ReportSkeleton />;
  if (state.status === "missing") return <ReportNotFound />;
  if (state.status === "error") return <ReportError message={state.message} onRetry={retry} />;

  const { report } = state;
  const names = { model: modelName, provider: providerName };
  let letter = 0;
  const next = () => String.fromCharCode(65 + letter++);

  return (
    <article>
      <header className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <Badge tone="neutral">Optimization report</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Your LLM cost report</h1>
        </div>
        <ReportActions report={report} />
      </header>

      <div className="space-y-14">
        <ReportSection id="summary" index={next()} title="Executive summary" className="border-t-0 pt-0">
          <ExecutiveSummary summary={report.summary} />
        </ReportSection>

        <ReportSection id="savings" index={next()} title="Savings breakdown" description="Where the monthly savings come from.">
          <SavingsBreakdown summary={report.summary} breakdown={report.breakdown} />
        </ReportSection>

        <ReportSection id="models" index={next()} title="Model recommendations">
          <ModelRecommendations recommendations={report.recommendations} names={names} />
        </ReportSection>

        {report.skippedOptimizations.length > 0 || report.configurationWarnings.length > 0 ? (
          <ReportSection id="notes" index={next()} title="Estimate notes">
            <div className="grid gap-5 md:grid-cols-2">
              {report.skippedOptimizations.length > 0 ? <SkippedOptimizations items={report.skippedOptimizations} /> : null}
              {report.configurationWarnings.length > 0 ? <ModelCoverage /> : null}
            </div>
          </ReportSection>
        ) : null}

        {report.assumptions.length > 0 ? (
          <ReportSection id="assumptions" index={next()} title="Assumptions">
            <Assumptions items={report.assumptions} />
          </ReportSection>
        ) : null}
      </div>

      {reportId ? (
        <div className="mt-14">
          <LeadCapture reportId={reportId} />
        </div>
      ) : null}
      <ReportFooterActions />
    </article>
  );
}
