import type { ModelPricing } from "../../config/pricing.js";
import type { CostEngineWorkload, MonthlyCost } from "./types.js";
import { CostEngineValidationError } from "./types.js";

const tokensPerMillion = 1_000_000;

export function calculateCurrentCost(
  workload: CostEngineWorkload,
  pricing: ModelPricing,
): MonthlyCost {
  const monthlyInputTokens =
    workload.requestsPerMonth * workload.avgInputTokens;
  const monthlyOutputTokens =
    workload.requestsPerMonth * workload.avgOutputTokens;
  const usesLongContext =
    pricing.longContext !== undefined &&
    workload.avgInputTokens > pricing.longContext.threshold;
  const inputRate = usesLongContext
    ? pricing.longContext!.input
    : pricing.standard.input;
  const outputRate = usesLongContext
    ? pricing.longContext!.output
    : pricing.standard.output;
  const inputCost = (monthlyInputTokens / tokensPerMillion) * inputRate;
  const outputCost = (monthlyOutputTokens / tokensPerMillion) * outputRate;
  const totalCost = inputCost + outputCost;

  if (
    !Number.isFinite(inputCost) ||
    !Number.isFinite(outputCost) ||
    !Number.isFinite(totalCost)
  ) {
    throw new CostEngineValidationError(
      `Cost calculation overflowed for ${pricing.providerId}/${pricing.modelId}.`,
    );
  }

  return {
    monthlyInputTokens,
    monthlyOutputTokens,
    inputRate,
    outputRate,
    inputCost,
    outputCost,
    totalCost,
  };
}
