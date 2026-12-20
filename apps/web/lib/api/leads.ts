import api from "../axios";

// POST /api/leads: reportId must be the report's uuid (not its publicId)
export const createLead = (lead: { reportId: string; email: string; company?: string; role?: string; spendBand?: string }) =>
  api.post<never, { leadId: string }>("/leads", lead);
