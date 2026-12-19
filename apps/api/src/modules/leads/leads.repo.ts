import { db, leads } from "@repo/db";
import type { CreateLeadInput } from "./leads.schema.js";

export async function createLeadRepo(input: CreateLeadInput) {
  const report = await db.query.reports.findFirst({
    where: (report, { eq }) => eq(report.id, input.reportId),
    columns: { publicId: true },
  });

  if (!report) {
    return undefined;
  }

  const [lead] = await db
    .insert(leads)
    .values({
      reportId: input.reportId,
      email: input.email,
      company: input.company ?? null,
      role: input.role ?? null,
      spendBand: input.spendBand ?? null,
    })
    .returning({ id: leads.id });

  if (!lead) {
    throw new Error("Lead insert did not return a created lead");
  }

  return { ...lead, publicId: report.publicId };
}
