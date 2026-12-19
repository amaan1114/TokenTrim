import { HttpError } from "../../utils/httpError.js";
import { shareReportByEmail } from "../../utils/shareReportByEmail.js";
import { createLeadRepo } from "./leads.repo.js";
import type { CreateLeadInput } from "./leads.schema.js";

export async function createLeadService(input: CreateLeadInput) {
  const lead = await createLeadRepo(input);

  if (!lead) {
    throw new HttpError(404, "Report not found");
  }

  await shareReportByEmail(input.email, lead.publicId);
  return { id: lead.id };
}
