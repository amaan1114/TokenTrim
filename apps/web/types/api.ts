/** Mirrors apps/api: workload.schema.ts, config/models.ts and report.services.ts responses. */

export const PROVIDER_IDS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq", "together"] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

export const TASK_TYPE_IDS = [
  "chat",
  "classification_extraction",
  "summarization",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPE_IDS)[number];

export const QUALITY_IDS = ["must_stay_frontier", "good_enough", "cheapest_that_works"] as const;
export type QualityRequirement = (typeof QUALITY_IDS)[number];

/** Body of POST /api/reports, and the response of POST /api/reports/intake/extract. */
export interface Workload {
  provider: ProviderId;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0..1 */
  cacheablePrefixShare: number;
  /** 0..1 */
  batchEligibleShare: number;
}

/** GET /api/reports/models */
export interface CatalogModel {
  id: string;
  name: string;
  tier: "flagship" | "mid" | "small";
  description: string;
}
export interface CatalogProvider {
  id: string;
  name: string;
  models: CatalogModel[];
}

/** POST /api/reports returns the stored row. Only these fields are used by the UI. */
export interface CreatedReport {
  /** Internal uuid. Leads reference the report by this id. */
  id: string;
  /** Public identifier used in report URLs and GET /api/reports/:publicId. */
  publicId: string;
}

export interface ReportSummary {
  currentMonthlyCost: number | null;
  optimizedMonthlyCost: number | null;
  monthlySavings: number | null;
  annualSavings: number | null;
  savingsPercentage: number | null;
}

export interface SavingsBreakdown {
  modelDowngradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedCapacitySavings: number;
}

export interface ModelAlternative {
  provider: string;
  model: string;
  monthlyCost: number;
  qualityTier: string;
  tradeoff: string;
}

export interface Recommendation {
  workloadIndex: number;
  taskType: string;
  qualityRequirement: string;
  current: { provider: string; model: string; monthlyCost: number };
  recommended: { provider: string; model: string; monthlyCost: number; qualityTier: string };
  savings: { monthly: number; percentage: number };
  reasoning: string;
  alternatives: ModelAlternative[];
}

/** GET /api/reports/:publicId */
export interface PublicReport {
  /** The structured workload(s) the report was built from. No free text or company names. */
  workloads: Workload[];
  summary: ReportSummary;
  breakdown: SavingsBreakdown | null;
  recommendations: Recommendation[];
  assumptions: string[];
  skippedOptimizations: string[];
  configurationWarnings: string[];
}
