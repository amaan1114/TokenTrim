import api from "../axios";

interface LeadInput {
  reportId: string; // the report's uuid, not its publicId
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
}

export async function createLead(lead: LeadInput) {
  return api.post<never, { leadId: string }>("/leads", lead);
}
