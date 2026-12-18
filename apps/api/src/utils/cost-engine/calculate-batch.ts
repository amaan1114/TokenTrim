import type { ModelPricing } from "../../config/pricing.js";
import type {
  BatchCalculation,
  CostEngineWorkload,
  MonthlyCost,
} from "./types.js";

export function calculateBatch(
  workload: CostEngineWorkload,
  pricing: ModelPricing,
  monthlyCost: MonthlyCost,
  cacheApplied: boolean,
  cachedInputBaselineCost: number,
): BatchCalculation {
  if (workload.batchEligibleShare === 0) {
    return { savings: 0 };
  }

  if (pricing.batchMultiplier === null) {
    return {
      savings: 0,
      skippedReason: "No verified batch pricing is configured for this model.",
    };
  }

  if (pricing.batchMultiplier === undefined) {
    return {
      savings: 0,
      skippedReason: "Batch pricing is missing for this model.",
    };
  }

  if (pricing.batchMultiplier >= 1) {
    return {
      savings: 0,
      skippedReason: "Configured batch pricing does not reduce token rates.",
    };
  }

  const uncachedInputCost = cacheApplied
    ? monthlyCost.inputCost - cachedInputBaselineCost
    : monthlyCost.inputCost;
  const batchEligibleCost = uncachedInputCost + monthlyCost.outputCost;
  const savings =
    batchEligibleCost *
    workload.batchEligibleShare *
    (1 - pricing.batchMultiplier);

  return { savings: Math.max(0, savings) };
}
