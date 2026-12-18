import type { ModelPricing } from "../../config/pricing.js";
import type {
  CacheCalculation,
  CostEngineWorkload,
  MonthlyCost,
} from "./types.js";

const tokensPerMillion = 1_000_000;

export function calculateCaching(
  workload: CostEngineWorkload,
  pricing: ModelPricing,
  monthlyCost: MonthlyCost,
): CacheCalculation {
  const eligibleTokens =
    monthlyCost.monthlyInputTokens * workload.cacheablePrefixShare;

  if (eligibleTokens === 0) {
    return {
      applied: false,
      eligibleTokens: 0,
      baselineEligibleCost: 0,
      savings: 0,
    };
  }

  const usesLongContext =
    pricing.longContext !== undefined &&
    workload.avgInputTokens > pricing.longContext.threshold;
  const cacheReadRate = usesLongContext
    ? pricing.longContext!.cachedInput
    : pricing.standard.cachedInput;
  const cacheWriteRate = usesLongContext
    ? pricing.longContext!.cacheWrite
    : pricing.cacheWrite?.short;

  if (cacheReadRate === undefined || cacheWriteRate === undefined) {
    return {
      applied: false,
      eligibleTokens,
      baselineEligibleCost: 0,
      savings: 0,
      skippedReason:
        "The selected model does not have both cache-read and cache-write pricing.",
    };
  }

  const writeTokens =
    workload.requestsPerMonth === 0
      ? 0
      : Math.min(
          eligibleTokens,
          workload.avgInputTokens * workload.cacheablePrefixShare,
        );
  const readTokens = eligibleTokens - writeTokens;
  const baselineEligibleCost =
    (eligibleTokens / tokensPerMillion) * monthlyCost.inputRate;
  const cacheCost =
    (writeTokens / tokensPerMillion) * cacheWriteRate +
    (readTokens / tokensPerMillion) * cacheReadRate;
  const savings = baselineEligibleCost - cacheCost;

  if (savings <= 0) {
    return {
      applied: false,
      eligibleTokens,
      baselineEligibleCost,
      savings: 0,
      skippedReason:
        "Cache write and read charges do not reduce the eligible input cost.",
    };
  }

  return {
    applied: true,
    eligibleTokens,
    baselineEligibleCost,
    savings,
  };
}
