import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../../utils/httpError.js";
import { httpResponse } from "../../utils/httpResponse.js";
import { createLeadService } from "./leads.service.js";
import { createLeadSchema } from "./leads.schema.js";

export const createLeadController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body: unknown = req.body;

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new HttpError(400, "Request body must be an object");
    }

    const result = createLeadSchema.safeParse(body);
    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
        .join("; ");
      throw new HttpError(400, details);
    }

    const lead = await createLeadService(result.data);
    httpResponse(res, req, next, "Lead submitted successfully", {
      leadId: lead.id,
    });
  } catch (error) {
    next(error);
  }
};
