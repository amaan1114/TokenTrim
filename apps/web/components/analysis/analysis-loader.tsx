"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { errorMessage } from "@/utils/errors";
import { createReport, extractWorkload } from "@/lib/api/reports";
import type { Workload } from "@/types/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { rememberReportId } from "@/utils/report-ids";

export type AnalysisSource = { kind: "form"; workload: Workload } | { kind: "text"; text: string };

const STAGES = [
  { title: "Understanding workload", detail: "Reading volume, token sizes and quality needs" },
  { title: "Estimating current spending", detail: "Pricing input and output tokens" },
  { title: "Evaluating alternative models", detail: "Screening models against your quality tier" },
  { title: "Identifying optimization opportunities", detail: "Checking caching and batch eligibility" },
  { title: "Generating final report", detail: "Waiting for the engine to finish" },
];
/** The stage indicator eases forward while the real requests run, and holds on the last stage. */
const TICK_MS = 1100;

function describe(w: Workload): string[] {
  return [
    `${w.requestsPerMonth.toLocaleString("en-US")} requests per month on ${w.model} (${w.provider})`,
    `${w.avgInputTokens.toLocaleString("en-US")} input and ${w.avgOutputTokens.toLocaleString("en-US")} output tokens per request`,
    `Task: ${w.taskType.replace(/_/g, " ")}, quality: ${w.qualityRequirement.replace(/_/g, " ")}`,
    `${Math.round(w.cacheablePrefixShare * 100)}% cacheable prefix, ${Math.round(w.batchEligibleShare * 100)}% batch-eligible`,
  ];
}

/** Turns the user's input into a saved report and returns its public id. */
async function createReportFromSource(source: AnalysisSource, onExtracted: (w: Workload) => void) {
  let workload: Workload;
  if (source.kind === "text") {
    workload = await extractWorkload(source.text);
    onExtracted(workload);
  } else {
    workload = source.workload;
  }
  const created = await createReport(workload);
  rememberReportId(created.publicId, created.id);
  return created.publicId;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function AnalysisLoader({ source, onCancel }: { source: AnalysisSource; onCancel: () => void }) {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const [understood, setUnderstood] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // React Strict Mode runs effects twice in development. Sharing one request per attempt
  // stops that from creating the same report twice.
  const request = useRef<{ attempt: number; promise: Promise<string> } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const ticker = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), TICK_MS);

    async function analyze() {
      try {
        if (request.current?.attempt !== attempt) {
          request.current = {
            attempt,
            promise: createReportFromSource(source, (w) => setUnderstood(describe(w))),
          };
        }
        const publicId = await request.current.promise;
        if (cancelled) return;

        clearInterval(ticker);
        setStage(STAGES.length);
        await wait(350);
        if (!cancelled) router.push(`/reports/${encodeURIComponent(publicId)}`);
      } catch (e) {
        if (cancelled) return;
        clearInterval(ticker);
        setError(errorMessage(e));
      }
    }

    analyze();
    return () => {
      cancelled = true;
      clearInterval(ticker);
    };
  }, [source, router, attempt]);

  function retry() {
    setError(null);
    setStage(0);
    setUnderstood(null);
    setAttempt((n) => n + 1);
  }

  const progress = Math.min(stage / STAGES.length, 1);

  return (
    <div className="mx-auto max-w-xl py-6" role="status" aria-live="polite">
      <div className="rounded-panel border border-rule bg-surface p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">
            {error ? "Analysis failed" : "Analyzing your workload"}
          </h2>
          <span className="num font-mono text-xs text-ink-3">
            {Math.min(stage + 1, STAGES.length)} / {STAGES.length}
          </span>
        </div>

        <div className="mt-4 h-1 overflow-hidden rounded-full bg-sunken" aria-hidden>
          <motion.div
            className={cn("h-full origin-left rounded-full", error ? "bg-alarm" : "bg-trim")}
            initial={false}
            animate={{ width: `${Math.max(progress, 0.04) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
          />
        </div>

        <ol className="mt-6 space-y-1">
          {STAGES.map((s, i) => {
            const done = i < stage;
            const active = i === stage && !error;
            const failed = i === stage && Boolean(error);
            return (
              <li
                key={s.title}
                className={cn(
                  "flex items-start gap-3 rounded-control px-3 py-2.5 transition-colors duration-200",
                  active && "bg-sunken/70",
                )}
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
                  {done ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-trim text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  ) : failed ? (
                    <CircleAlert className="size-5 text-alarm" />
                  ) : active ? (
                    <LoaderCircle className="size-[18px] animate-spin text-ink" />
                  ) : (
                    <span className="size-2 rounded-full bg-rule-strong" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className={cn("text-sm font-medium", done || active ? "text-ink" : "text-ink-3")}>{s.title}</p>
                  <AnimatePresence initial={false}>
                    {active ? (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden text-[13px] text-ink-3"
                      >
                        {s.detail}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ol>

        {understood && !error ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6 rounded-control border border-rule bg-paper p-4"
          >
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Extracted from your description</p>
            <ul className="mt-2 space-y-1 text-[13px] text-ink-2">
              {understood.map((u) => (
                <li key={u} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-trim" />
                  {u}
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-control border border-alarm/20 bg-alarm-soft p-4">
            <p role="alert" className="text-sm text-alarm">
              {error}
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={retry}>
                Try again
              </Button>
              <Button size="sm" variant="secondary" onClick={onCancel}>
                Edit input
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex justify-end">
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
