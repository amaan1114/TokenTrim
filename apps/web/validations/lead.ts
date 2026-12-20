import { z } from "zod";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

/** Mirrors apps/api leads.schema.ts. */
export const leadFormSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  company: optionalText,
  role: optionalText,
  spendBand: optionalText,
});

export type LeadFormValues = z.input<typeof leadFormSchema>;
