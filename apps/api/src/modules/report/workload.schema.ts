import { z } from "zod";

export const workloadSchema = z.object({
  provider: z.enum([
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "groq",
    "together",
  ]),

  model: z.string().min(1),

  requestsPerMonth: z.number().int().positive(),

  avgInputTokens: z.number().int().nonnegative(),

  avgOutputTokens: z.number().int().nonnegative(),

  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarization",
    "code_generation",
    "rag_qa",
    "agentic",
  ]),

  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]),

  cacheablePrefixShare: z.number().min(0).max(1),

  batchEligibleShare: z.number().min(0).max(1),
});