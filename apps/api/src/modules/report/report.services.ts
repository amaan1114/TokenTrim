import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { HttpError } from "../../utils/httpError.js";
import { costOptimisationEngine } from "../../utils/costOptimisation.js";
import { workloadSchema } from "./workload.schema.js";
import { extractText } from "../../utils/llmExtracter.js";
import { createReportRepo } from "./report.repo.js";

export function extractReportService(text: string) {
  return extractText(text);
}

export async function createReportService(
  data: z.infer<typeof workloadSchema>,
) {
  const publicId = await bcrypt.hash(randomUUID(), 10);
  const optimization = await costOptimisationEngine(data);

  if (!optimization) {
    throw new HttpError(501, "Cost optimization engine is not implemented");
  }

  return createReportRepo({ publicId, workload: data, optimization });
}
