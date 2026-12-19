import { z } from "zod";

const optionalFormText = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().min(1).optional(),
);

export const createLeadSchema = z
  .object({
    reportId: z.string().uuid(),
    email: z.string().trim().email(),
    company: optionalFormText,
    role: optionalFormText,
    spendBand: optionalFormText,
  })
  .strict();

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
