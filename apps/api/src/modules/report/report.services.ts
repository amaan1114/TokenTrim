import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { HttpError } from "../../utils/httpError.js";
import {
  CostEngineValidationError,
  optimizeWorkloads,
  type OptimizationResult,
} from "../../utils/cost-engine/index.js";
import { workloadSchema } from "./workload.schema.js";
import { extractText } from "../../utils/llmExtracter.js";
import { createReportRepo, getPublicReportRepo } from "./report.repo.js";

export function extractReportService(text: string) {
  return extractText(text);
}

export async function createReportService(
  data: z.infer<typeof workloadSchema>,
) {
  let optimization: OptimizationResult;
  try {
    optimization = optimizeWorkloads([data]);
  } catch (error) {
    if (error instanceof CostEngineValidationError) {
      throw new HttpError(400, error.message);
    }
    throw error;
  }

  const publicId = await bcrypt.hash(randomUUID(), 10);
  return createReportRepo({ publicId, workload: data, optimization });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getFiniteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function getString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function getDatabaseNumber(value: string | null): number | null {
  if (value === null) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getPublicRecommendation(value: unknown) {
  if (
    !isRecord(value) ||
    !isRecord(value.current) ||
    !isRecord(value.recommended) ||
    !isRecord(value.savings)
  ) {
    return undefined;
  }

  const workloadIndex = getFiniteNumber(value.workloadIndex);
  const taskType = getString(value.taskType);
  const qualityRequirement = getString(value.qualityRequirement);
  const currentProvider = getString(value.current.provider);
  const currentModel = getString(value.current.model);
  const currentMonthlyCost = getFiniteNumber(value.current.monthlyCost);
  const recommendedProvider = getString(value.recommended.provider);
  const recommendedModel = getString(value.recommended.model);
  const recommendedMonthlyCost = getFiniteNumber(value.recommended.monthlyCost);
  const qualityTier = getString(value.recommended.qualityTier);
  const monthlySavings = getFiniteNumber(value.savings.monthly);
  const savingsPercentage = getFiniteNumber(value.savings.percentage);

  if (
    workloadIndex === undefined ||
    taskType === undefined ||
    qualityRequirement === undefined ||
    currentProvider === undefined ||
    currentModel === undefined ||
    currentMonthlyCost === undefined ||
    recommendedProvider === undefined ||
    recommendedModel === undefined ||
    recommendedMonthlyCost === undefined ||
    qualityTier === undefined ||
    monthlySavings === undefined ||
    savingsPercentage === undefined
  ) {
    return undefined;
  }

  return {
    workloadIndex,
    taskType,
    qualityRequirement,
    current: {
      provider: currentProvider,
      model: currentModel,
      monthlyCost: currentMonthlyCost,
    },
    recommended: {
      provider: recommendedProvider,
      model: recommendedModel,
      monthlyCost: recommendedMonthlyCost,
      qualityTier,
    },
    savings: { monthly: monthlySavings, percentage: savingsPercentage },
    reasoning: getString(value.reasoning) ?? "",
    alternatives: Array.isArray(value.alternatives)
      ? value.alternatives.flatMap((alternative) => {
          if (!isRecord(alternative)) {
            return [];
          }

          const provider = getString(alternative.provider);
          const model = getString(alternative.model);
          const monthlyCost = getFiniteNumber(alternative.monthlyCost);
          const alternativeQualityTier = getString(alternative.qualityTier);

          if (
            provider === undefined ||
            model === undefined ||
            monthlyCost === undefined ||
            alternativeQualityTier === undefined
          ) {
            return [];
          }

          return [
            {
              provider,
              model,
              monthlyCost,
              qualityTier: alternativeQualityTier,
              tradeoff: getString(alternative.tradeoff) ?? "",
            },
          ];
        })
      : [],
  };
}

function getPublicResult(results: unknown) {
  if (!isRecord(results)) {
    return undefined;
  }

  const summary = isRecord(results.summary) ? results.summary : undefined;
  const breakdown = isRecord(results.breakdown) ? results.breakdown : undefined;

  return {
    summary: {
      savingsPercentage: summary
        ? (getFiniteNumber(summary.savingsPercentage) ?? null)
        : null,
    },
    breakdown: breakdown
      ? {
          modelDowngradeSavings:
            getFiniteNumber(breakdown.modelDowngradeSavings) ?? 0,
          cachingSavings: getFiniteNumber(breakdown.cachingSavings) ?? 0,
          batchSavings: getFiniteNumber(breakdown.batchSavings) ?? 0,
          routingSavings: getFiniteNumber(breakdown.routingSavings) ?? 0,
          committedCapacitySavings:
            getFiniteNumber(breakdown.committedCapacitySavings) ?? 0,
        }
      : null,
    recommendations: Array.isArray(results.recommendations)
      ? results.recommendations.flatMap((recommendation) => {
          const publicRecommendation = getPublicRecommendation(recommendation);
          return publicRecommendation ? [publicRecommendation] : [];
        })
      : [],
    assumptions: Array.isArray(results.assumptions)
      ? results.assumptions.filter(
          (assumption): assumption is string => typeof assumption === "string",
        )
      : [],
    skippedOptimizations: Array.isArray(results.skippedOptimizations)
      ? results.skippedOptimizations.filter(
          (reason): reason is string => typeof reason === "string",
        )
      : [],
    configurationWarnings: Array.isArray(results.configurationWarnings)
      ? results.configurationWarnings.filter(
          (warning): warning is string => typeof warning === "string",
        )
      : [],
  };
}

/**
 * Only the structured workload fields are public. Parsing with workloadSchema drops
 * anything else, and free text (such as a company name in a plain-English description)
 * is never stored with the report, so it cannot appear here.
 */
function getPublicWorkloads(workloads: unknown) {
  if (!Array.isArray(workloads)) {
    return [];
  }

  return workloads.flatMap((workload) => {
    const parsed = workloadSchema.safeParse(workload);
    return parsed.success ? [parsed.data] : [];
  });
}

export async function getPublicReportService(publicId: string) {
  const report = await getPublicReportRepo(publicId);

  if (!report) {
    throw new HttpError(404, "Report not found");
  }

  const publicResult = getPublicResult(report.results);

  return {
    workloads: getPublicWorkloads(report.workloads),
    summary: {
      currentMonthlyCost: getDatabaseNumber(report.currentMonthlyCost),
      optimizedMonthlyCost: getDatabaseNumber(report.optimizedMonthlyCost),
      monthlySavings: getDatabaseNumber(report.monthlySavings),
      annualSavings: getDatabaseNumber(report.annualSavings),
      savingsPercentage: publicResult?.summary.savingsPercentage ?? null,
    },
    breakdown: publicResult?.breakdown ?? null,
    recommendations: publicResult?.recommendations ?? [],
    assumptions: publicResult?.assumptions ?? [],
    skippedOptimizations: publicResult?.skippedOptimizations ?? [],
    configurationWarnings: publicResult?.configurationWarnings ?? [],
  };
}
