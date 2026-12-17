import type { z } from "zod";
import { workloadSchema } from "../modules/report/workload.schema.js";

export interface WorkloadRecommendation {
  workloadIndex: number;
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
  savings: {
    monthly: number;
    percentage: number;
  };
  reasoning: string;
  alternatives: {
    provider: string;
    model: string;
    monthlyCost: number;
    qualityTier: string;
    tradeoff: string;
  }[];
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
}

//yet to implement the engine.
export const costOptimisationEngine = (
  _workload: z.infer<typeof workloadSchema>,
): OptimizationResult | undefined => {
  return undefined;
};
