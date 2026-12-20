import { z } from "zod";
import { PROVIDER_IDS, QUALITY_IDS, TASK_TYPE_IDS } from "@/types/api";

/**
 * Mirrors apps/api workload.schema.ts:
 * requestsPerMonth is a positive int, token averages are non-negative ints,
 * the two shares are numbers between 0 and 1 (the form edits them as percents).
 */
export const workloadFormSchema = z.object({
  provider: z.enum(PROVIDER_IDS),
  model: z.string().min(1, "Select a model"),
  requestsPerMonth: z
    .number({ error: "Enter a number" })
    .int("Use a whole number")
    .positive("Must be greater than 0"),
  avgInputTokens: z
    .number({ error: "Enter a number" })
    .int("Use a whole number")
    .nonnegative("Cannot be negative"),
  avgOutputTokens: z
    .number({ error: "Enter a number" })
    .int("Use a whole number")
    .nonnegative("Cannot be negative"),
  taskType: z.enum(TASK_TYPE_IDS),
  qualityRequirement: z.enum(QUALITY_IDS),
  cacheablePrefixPercent: z.number().min(0).max(100),
  batchEligiblePercent: z.number().min(0).max(100),
});

export type WorkloadFormValues = z.infer<typeof workloadFormSchema>;

/** The extract endpoint rejects empty text; the limit here is a UI guard only. */
export const nlPromptSchema = z
  .string()
  .trim()
  .min(1, "Describe your workload first.")
  .max(4000, "Keep it under 4,000 characters.");
