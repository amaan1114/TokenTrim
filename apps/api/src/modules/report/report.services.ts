import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { HttpError } from "../../utils/httpError.js";
import {
  CostEngineValidationError,
  optimizeWorkloads,
  type OptimizationResult,
} from "../../utils/cost-engine/index.js";
import { workloadSchema } from "./workload.schema.js";
import { extractText } from "../../utils/llmExtracter.js";
import { createReportRepo } from "./report.repo.js";

export function extractReportService(text: string) {
  return extractText(text);
}

export async function createReportService(
  data: z.infer<typeof workloadSchema>,
) {
  let optimization: OptimizationResult;
  try {
    optimization = optimizeWorkloads([data]);
  } catch (error) {
    if (error instanceof CostEngineValidationError) {
      throw new HttpError(400, error.message);
    }
    throw error;
  }

  const publicId = await bcrypt.hash(randomUUID(), 10);
  return createReportRepo({ publicId, workload: data, optimization });
}
