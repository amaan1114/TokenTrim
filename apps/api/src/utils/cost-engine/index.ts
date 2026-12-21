import { MODEL_CATALOG } from "../../config/models.js";
import { MODEL_PRICING } from "../../config/pricing.js";
import { MODEL_TIERS } from "../../config/model-tiers.js";
import type { ModelProvider } from "../../config/models.js";
import type { ModelPricing } from "../../config/pricing.js";
import type { ModelTierConfig } from "../../config/model-tiers.js";
import { calculateBatch } from "./calculate-batch.js";
import { calculateCaching } from "./calculate-caching.js";
import { calculateCurrentCost } from "./calculate-current-cost.js";
import { calculateRouting } from "./calculate-routing.js";
import { selectModel } from "./optimize-model.js";
import {
  CostEngineValidationError,
  type CostEngineOptions,
  type CostEngineWorkload,
  type OptimizationResult,
  type WorkloadRecommendation,
} from "./types.js";

const defaultRoutingShare = 0.3;
const defaultCommittedCapacityDiscount = 0.2;
const monetaryPrecision = 1_000_000;

interface WorkloadResult {
  currentCost: number;
  optimizedCost: number;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedCapacitySavings: number;
  recommendation: WorkloadRecommendation;
  skipped: string[];
}

function roundMoney(value: number): number {
  return (
    Math.round((value + Number.EPSILON) * monetaryPrecision) / monetaryPrecision
  );
}

function roundPercentage(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateShare(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new CostEngineValidationError(
      `${name} must be a finite number between 0 and 1.`,
    );
  }
}

function validateWorkload(workload: CostEngineWorkload, index: number): void {
  const numericFields = [
    ["requestsPerMonth", workload.requestsPerMonth],
    ["avgInputTokens", workload.avgInputTokens],
    ["avgOutputTokens", workload.avgOutputTokens],
  ] as const;

  for (const [field, value] of numericFields) {
    if (!Number.isInteger(value) || value < 0) {
      throw new CostEngineValidationError(
        `Workload ${index + 1}: ${field} must be a non-negative integer.`,
      );
    }
  }

  validateShare("cacheablePrefixShare", workload.cacheablePrefixShare);
  validateShare("batchEligibleShare", workload.batchEligibleShare);

  if (
    workload.requestsPerMonth * workload.avgInputTokens >
      Number.MAX_SAFE_INTEGER ||
    workload.requestsPerMonth * workload.avgOutputTokens >
      Number.MAX_SAFE_INTEGER
  ) {
    throw new CostEngineValidationError(
      `Workload ${index + 1}: monthly token volume exceeds the safe integer range.`,
    );
  }
}

function getConfigurationWarnings(
  catalog: readonly ModelProvider[],
  pricing: readonly ModelPricing[],
  modelTiers: ModelTierConfig,
): string[] {
  const catalogKeys = new Set(
    catalog.flatMap((provider) =>
      provider.models.map((model) => `${provider.id}/${model.id}`),
    ),
  );
  const pricingKeys = new Set(
    pricing.map((item) => `${item.providerId}/${item.modelId}`),
  );
  const warnings = new Set<string>();

  for (const provider of catalog) {
    for (const model of provider.models) {
      const key = `${provider.id}/${model.id}`;
      if (!pricingKeys.has(key)) {
        warnings.add(
          `Model ${key} is in MODEL_CATALOG but has no MODEL_PRICING entry.`,
        );
      }
    }
  }

  for (const item of pricing) {
    const key = `${item.providerId}/${item.modelId}`;
    if (!catalogKeys.has(key)) {
      warnings.add(
        `Pricing ${key} has no matching MODEL_CATALOG entry and cannot be selected.`,
      );
    }
  }

  for (const [taskType, requirements] of Object.entries(modelTiers)) {
    for (const [requirement, modelIds] of Object.entries(requirements)) {
      for (const modelId of modelIds) {
        if (
          !catalog.some((provider) =>
            provider.models.some((model) => model.id === modelId),
          )
        ) {
          warnings.add(
            `MODEL_TIERS.${taskType}.${requirement} references unknown model ${modelId}.`,
          );
        }
      }
    }
  }

  return [...warnings].sort();
}

function buildRecommendation(
  workload: CostEngineWorkload,
  index: number,
  currentCost: number,
  optimizedCost: number,
  selectedProviderId: string,
  selectedProviderName: string,
  selectedModel: WorkloadRecommendation["recommended"] & {
    description: string;
  },
  candidates: ReturnType<typeof selectModel>["candidates"],
  route: ReturnType<typeof selectModel>["candidates"][number] | undefined,
  routingShare: number,
): WorkloadRecommendation {
  const savings = Math.max(0, currentCost - optimizedCost);
  const recommendation: WorkloadRecommendation = {
    workloadIndex: index + 1,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    current: {
      provider: workload.provider,
      model: workload.model,
      monthlyCost: roundMoney(currentCost),
    },
    recommended: {
      provider: selectedProviderId,
      model: selectedModel.model,
      monthlyCost: roundMoney(optimizedCost),
      qualityTier: selectedModel.qualityTier,
    },
    savings: {
      monthly: roundMoney(savings),
      percentage:
        currentCost === 0 ? 0 : roundPercentage((savings / currentCost) * 100),
    },
    reasoning:
      selectedProviderId === workload.provider &&
      selectedModel.model === workload.model
        ? "The current model was retained because no eligible, priced replacement is cheaper."
        : `Selected ${selectedProviderName} ${selectedModel.model} as the cheapest eligible replacement; the reported monthly cost includes applicable optimizations.`,
    alternatives: candidates.slice(0, 3).map((candidate) => ({
      provider: candidate.providerId,
      model: candidate.model.id,
      monthlyCost: roundMoney(candidate.monthlyCost),
      qualityTier: candidate.model.tier,
      tradeoff: candidate.model.description,
    })),
  };

  if (route) {
    recommendation.routing = {
      provider: route.providerId,
      model: route.model.id,
      requestShare: routingShare,
    };
  }

  return recommendation;
}

function optimizeWorkload(
  workload: CostEngineWorkload,
  index: number,
  catalog: readonly ModelProvider[],
  pricing: readonly ModelPricing[],
  modelTiers: ModelTierConfig,
  routingShare: number,
  committedCapacityDiscount: number,
): WorkloadResult {
  validateWorkload(workload, index);
  const selection = selectModel(workload, catalog, pricing, modelTiers);
  const currentCost = selection.current.monthlyCost;
  const selectedCost = calculateCurrentCost(
    workload,
    selection.selected.pricing,
  );
  const caching = calculateCaching(
    workload,
    selection.selected.pricing,
    selectedCost,
  );
  const afterCaching = selectedCost.totalCost - caching.savings;
  const batch = calculateBatch(
    workload,
    selection.selected.pricing,
    selectedCost,
    caching.applied,
    caching.baselineEligibleCost,
  );
  const afterBatch = afterCaching - batch.savings;
  const skipped = selection.skipped.map(
    (reason) => `Workload ${index + 1}: ${reason}`,
  );

  if (selection.candidates.length === 0) {
    skipped.push(
      `Workload ${index + 1}: model downgrade skipped because no quality-eligible alternative has both catalog and pricing entries.`,
    );
  } else if (selection.selected === selection.current) {
    skipped.push(
      `Workload ${index + 1}: model downgrade skipped because no eligible replacement is cheaper than the current model.`,
    );
  }

  if (caching.skippedReason) {
    skipped.push(
      `Workload ${index + 1}: prompt caching skipped. ${caching.skippedReason}`,
    );
  }
  if (batch.skippedReason) {
    skipped.push(
      `Workload ${index + 1}: batch processing skipped. ${batch.skippedReason}`,
    );
  }

  const routeCandidates = selection.candidates.filter(
    (candidate) => candidate.monthlyCost < selection.selected.monthlyCost,
  );
  const routeCandidate = routeCandidates[0];
  let routingSavings = 0;
  let routedModel: (typeof routeCandidates)[number] | undefined;

  if (routingShare > 0) {
    if (routeCandidate) {
      const routing = calculateRouting(
        afterBatch,
        routeCandidate.monthlyCost,
        routingShare,
      );
      if (routing.savings > 0) {
        routingSavings = routing.savings;
        routedModel = routeCandidate;
      } else {
        skipped.push(
          `Workload ${index + 1}: intelligent routing skipped because the weighted routed cost does not save money after earlier optimizations.`,
        );
      }
    } else {
      skipped.push(
        `Workload ${index + 1}: intelligent routing skipped because no cheaper, priced model remains in the quality-eligible candidate list.`,
      );
    }
  }

  const afterRouting = afterBatch - routingSavings;
  const committedCapacitySavings = afterRouting * committedCapacityDiscount;
  const optimizedCost = Math.min(
    currentCost,
    Math.max(0, afterRouting - committedCapacitySavings),
  );
  const selectedModel = {
    provider: selection.selected.providerId,
    model: selection.selected.model.id,
    monthlyCost: optimizedCost,
    qualityTier: selection.selected.model.tier,
    description: selection.selected.model.description,
  };

  return {
    currentCost,
    optimizedCost,
    downgradeSavings: selection.downgradeSavings,
    cachingSavings: caching.savings,
    batchSavings: batch.savings,
    routingSavings,
    committedCapacitySavings,
    recommendation: buildRecommendation(
      workload,
      index,
      currentCost,
      optimizedCost,
      selectedModel.provider,
      selection.selected.providerName,
      selectedModel,
      selection.candidates,
      routedModel,
      routingShare,
    ),
    skipped,
  };
}

export function optimizeWorkloads(
  workloads: readonly CostEngineWorkload[],
  options: CostEngineOptions = {},
): OptimizationResult {
  if (!Array.isArray(workloads)) {
    throw new CostEngineValidationError("Workloads must be an array.");
  }

  const catalog = options.catalog ?? MODEL_CATALOG;
  const pricing = options.pricing ?? MODEL_PRICING;
  const modelTiers = options.modelTiers ?? MODEL_TIERS;
  const routingShare = options.routingShare ?? defaultRoutingShare;
  const committedCapacityDiscount =
    options.committedCapacityDiscount ?? defaultCommittedCapacityDiscount;

  validateShare("routingShare", routingShare);
  validateShare("committedCapacityDiscount", committedCapacityDiscount);

  const results = workloads.map((workload, index) =>
    optimizeWorkload(
      workload,
      index,
      catalog,
      pricing,
      modelTiers,
      routingShare,
      committedCapacityDiscount,
    ),
  );
  const currentMonthlyCost = results.reduce(
    (total, result) => total + result.currentCost,
    0,
  );
  const optimizedMonthlyCost = Math.min(
    currentMonthlyCost,
    results.reduce((total, result) => total + result.optimizedCost, 0),
  );
  const monthlySavings = Math.max(
    0,
    roundMoney(currentMonthlyCost) - roundMoney(optimizedMonthlyCost),
  );
  const breakdown = {
    modelDowngradeSavings: roundMoney(
      results.reduce((total, result) => total + result.downgradeSavings, 0),
    ),
    cachingSavings: roundMoney(
      results.reduce((total, result) => total + result.cachingSavings, 0),
    ),
    batchSavings: roundMoney(
      results.reduce((total, result) => total + result.batchSavings, 0),
    ),
    routingSavings: roundMoney(
      results.reduce((total, result) => total + result.routingSavings, 0),
    ),
    committedCapacitySavings: roundMoney(
      results.reduce(
        (total, result) => total + result.committedCapacitySavings,
        0,
      ),
    ),
  };
  const breakdownSum = roundMoney(
    Object.values(breakdown).reduce((total, amount) => total + amount, 0),
  );
  const roundingAdjustment = roundMoney(monthlySavings - breakdownSum);

  if (roundingAdjustment !== 0) {
    const largestCategory = Object.keys(breakdown).reduce((largest, key) =>
      breakdown[key as keyof typeof breakdown] >
      breakdown[largest as keyof typeof breakdown]
        ? key
        : largest,
    );
    const category = largestCategory as keyof typeof breakdown;
    breakdown[category] = roundMoney(breakdown[category] + roundingAdjustment);
  }

  return {
    summary: {
      currentMonthlyCost: roundMoney(currentMonthlyCost),
      optimizedMonthlyCost: roundMoney(optimizedMonthlyCost),
      monthlySavings,
      annualSavings: roundMoney(monthlySavings * 12),
      savingsPercentage:
        currentMonthlyCost === 0
          ? 0
          : roundPercentage(
              (monthlySavings / roundMoney(currentMonthlyCost)) * 100,
            ),
    },
    breakdown,
    recommendations: results.map((result) => result.recommendation),
    assumptions: [
      "All prices are USD per 1,000,000 tokens and use configured standard rates unless a per-request input length exceeds the configured long-context threshold; scheduled rates are not used because workload timing is not provided.",
      "Caching assumes one short-lived cache write per workload per month and treats the remaining eligible prefix tokens as cache reads; cache duration and distinct-prefix counts are not configured.",
      "Batch discounts apply only to the configured eligible share of uncached input and output costs. Missing or null batch multipliers are treated as unsupported.",
      `Intelligent routing attempts to send ${roundPercentage(routingShare * 100)}% of requests to an eligible lower-cost model. Routed traffic is priced at standard rates and does not receive additional caching or batch discounts.`,
      `Meterline committed capacity is modeled as a ${roundPercentage(committedCapacityDiscount * 100)}% discount on all spend remaining after other optimizations; this is an assignment assumption, not a verified commercial quote.`,
      `Model recommendations are limited to the supported models: ${[
        ...new Set(
          Object.values(modelTiers).flatMap((tiers) => [
            ...tiers.must_stay_frontier,
            ...tiers.good_enough,
            ...tiers.cheapest_that_works,
          ]),
        ),
      ].join(", ")}. Tier membership reflects configured benchmark assumptions and does not guarantee equivalent quality.`,
      "Monetary outputs are rounded to six decimal places after calculations.",
    ],
    skippedOptimizations: results.flatMap((result) => result.skipped),
    configurationWarnings: getConfigurationWarnings(
      catalog,
      pricing,
      modelTiers,
    ),
  };
}

export { CostEngineValidationError };
export type {
  CostEngineOptions,
  CostEngineWorkload,
  OptimizationResult,
  WorkloadRecommendation,
} from "./types.js";
