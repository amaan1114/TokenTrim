import type { ModelProvider } from "../../config/models.js";
import type { ModelPricing } from "../../config/pricing.js";
import type {
  ModelTierConfig,
  QualityRequirement,
  TaskType,
} from "../../config/model-tiers.js";

export interface CostEngineWorkload {
  provider: string;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cacheablePrefixShare: number;
  batchEligibleShare: number;
}

export interface CostEngineOptions {
  catalog?: readonly ModelProvider[];
  pricing?: readonly ModelPricing[];
  modelTiers?: ModelTierConfig;
  routingShare?: number;
  committedCapacityDiscount?: number;
}

export interface MonthlyCost {
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  inputRate: number;
  outputRate: number;
  inputCost: number;
  outputCost: number;
  totalCost: number;
}

export interface CacheCalculation {
  applied: boolean;
  eligibleTokens: number;
  baselineEligibleCost: number;
  savings: number;
  skippedReason?: string;
}

export interface BatchCalculation {
  savings: number;
  skippedReason?: string;
}

export interface ModelAlternative {
  provider: string;
  model: string;
  monthlyCost: number;
  qualityTier: string;
  tradeoff: string;
}

export interface WorkloadRecommendation {
  workloadIndex: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  current: {
    provider: string;
    model: string;
    monthlyCost: number;
  };
  recommended: {
    provider: string;
    model: string;
    monthlyCost: number;
    qualityTier: string;
  };
  routing?: {
    provider: string;
    model: string;
    requestShare: number;
  };
  savings: {
    monthly: number;
    percentage: number;
  };
  reasoning: string;
  alternatives: ModelAlternative[];
}

export interface OptimizationResult {
  summary: {
    currentMonthlyCost: number;
    optimizedMonthlyCost: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPercentage: number;
  };
  breakdown: {
    modelDowngradeSavings: number;
    cachingSavings: number;
    batchSavings: number;
    routingSavings: number;
    committedCapacitySavings: number;
  };
  recommendations: WorkloadRecommendation[];
  assumptions: string[];
  skippedOptimizations: string[];
  configurationWarnings: string[];
}

export class CostEngineValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CostEngineValidationError";
  }
}
