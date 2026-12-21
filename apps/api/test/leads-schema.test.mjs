import assert from "node:assert/strict";
import test from "node:test";
import { createLeadSchema } from "../src/modules/leads/leads.schema.ts";
import { createPublicReportUrl } from "../src/utils/shareReportByEmail.ts";

test("validates required lead form fields and normalizes optional blank fields", () => {
  const result = createLeadSchema.safeParse({
    reportId: "123e4567-e89b-12d3-a456-426614174000",
    email: "  user@example.com  ",
    company: "",
    role: "  ",
    spendBand: "  ",
  });

  assert.equal(result.success, true);
  if (!result.success) {
    return;
  }

  assert.deepEqual(result.data, {
    reportId: "123e4567-e89b-12d3-a456-426614174000",
    email: "user@example.com",
    company: undefined,
    role: undefined,
    spendBand: undefined,
  });

  const withSpendBand = createLeadSchema.parse({
    reportId: "123e4567-e89b-12d3-a456-426614174000",
    email: "user@example.com",
    spendBand: "  $10k-$25k  ",
  });
  assert.equal(withSpendBand.spendBand, "$10k-$25k");
});

test("requires a valid report ID and email", () => {
  const result = createLeadSchema.safeParse({
    reportId: "not-a-uuid",
    email: "not-an-email",
  });

  assert.equal(result.success, false);
});

test("rejects fields that the leads table cannot store", () => {
  const result = createLeadSchema.safeParse({
    reportId: "123e4567-e89b-12d3-a456-426614174000",
    email: "user@example.com",
    name: "User Name",
  });

  assert.equal(result.success, false);
});

test("builds the shareable report URL from the frontend origin and public ID", () => {
  assert.equal(
    createPublicReportUrl("https://app.example.com/reports/", "report/id"),
    "https://app.example.com/shared/report%2Fid",
  );
  assert.equal(
    createPublicReportUrl("https://app.example.com", "abc"),
    "https://app.example.com/shared/abc",
  );
});
