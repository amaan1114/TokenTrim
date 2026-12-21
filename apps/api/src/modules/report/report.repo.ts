import { db, reports } from "@repo/db";
import type { z } from "zod";
import type { OptimizationResult } from "../../utils/cost-engine/index.js";
import { workloadSchema } from "./workload.schema.js";

type Workload = z.infer<typeof workloadSchema>;

interface CreateReportRecord {
  publicId: string;
  workload: Workload;
  optimization: OptimizationResult;
}

export async function createReportRepo({
  publicId,
  workload,
  optimization,
}: CreateReportRecord) {
  const [report] = await db
    .insert(reports)
    .values({
      publicId,
      inputMode: "form",
      workloads: [workload],
      results: optimization,
      assumptions: optimization.assumptions,
      currentMonthlyCost: String(optimization.summary.currentMonthlyCost),
      optimizedMonthlyCost: String(optimization.summary.optimizedMonthlyCost),
      monthlySavings: String(optimization.summary.monthlySavings),
      annualSavings: String(optimization.summary.annualSavings),
    })
    .returning();

  if (!report) {
    throw new Error("Report insert did not return a created report");
  }

  return report;
}

export async function getPublicReportRepo(publicId: string) {
  return db.query.reports.findFirst({
    where: (report, { eq }) => eq(report.publicId, publicId),
    columns: {
      workloads: true,
      results: true,
      currentMonthlyCost: true,
      optimizedMonthlyCost: true,
      monthlySavings: true,
      annualSavings: true,
    },
  });
}
