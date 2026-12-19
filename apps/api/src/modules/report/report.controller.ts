import type { Request, Response, NextFunction } from "express";
import {
  createReportService,
  extractReportService,
  getPublicReportService,
} from "./report.services.js";
import { HttpError } from "../../utils/httpError.js";
import { httpResponse } from "../../utils/httpResponse.js";
import { workloadSchema } from "./workload.schema.js";
import { MODEL_CATALOG } from "../../config/models.js";

// Set of workload fields that should be treated as numeric values
const numericWorkloadFields = new Set([
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "cacheablePrefixShare",
  "batchEligibleShare",
]);

//extract workload details from user given english text.
export const extractReportController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body: unknown = req.body;
    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body) ||
      !("text" in body) ||
      typeof body.text !== "string" ||
      body.text.trim().length === 0
    ) {
      throw new HttpError(400, "Request body must include non-empty text");
    }

    const workload = await extractReportService(body.text);
    httpResponse(res, req, next, "Workload extracted successfully", workload);
  } catch (error) {
    next(error);
  }
};

//create a report from the workload details.
export const createReportController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body: unknown = req.body;

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new HttpError(400, "Request body must be an object");
    }

    const normalizedBody: Record<string, unknown> = {};

    for (const [field, value] of Object.entries(body)) {
      normalizedBody[field] =
        numericWorkloadFields.has(field) &&
        typeof value === "string" &&
        value.trim().length > 0
          ? Number(value)
          : value;
    }

    const result = workloadSchema.safeParse(normalizedBody);

    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
        .join("; ");
      throw new HttpError(400, details);
    }

    const report = await createReportService(result.data);

    httpResponse(res, req, next, "Report created successfully", report);
  } catch (error) {
    next(error);
  }
};

export const getModelsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    httpResponse(
      res,
      req,
      next,
      "Models retrieved successfully",
      MODEL_CATALOG,
    );
  } catch (error) {
    next(error);
  }
};

export const getPublicReportController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const publicId = req.params.publicId;
    if (typeof publicId !== "string" || publicId.length === 0) {
      throw new HttpError(400, "A public report ID is required");
    }

    const report = await getPublicReportService(publicId);
    httpResponse(res, req, next, "Report retrieved successfully", report);
  } catch (error) {
    next(error);
  }
};


