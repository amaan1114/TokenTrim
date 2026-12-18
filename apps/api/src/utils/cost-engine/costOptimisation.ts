import { optimizeWorkloads } from "./index.js";
import type {
  CostEngineOptions,
  CostEngineWorkload,
  OptimizationResult,
} from "./types.js";

export { optimizeWorkloads };
export type {
  CostEngineOptions,
  CostEngineWorkload,
  OptimizationResult,
  WorkloadRecommendation,
} from "./types.js";

export function costOptimisationEngine(
  input: CostEngineWorkload | CostEngineWorkload[],
  options?: CostEngineOptions,
): OptimizationResult {
  return optimizeWorkloads(Array.isArray(input) ? input : [input], options);
}
