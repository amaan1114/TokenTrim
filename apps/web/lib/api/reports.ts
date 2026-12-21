import api from "../axios";
import type { CatalogProvider, CreatedReport, PublicReport, Workload } from "@/types/api";

export async function extractWorkload(text: string) {
  return api.post<never, Workload>("/reports/intake/extract", { text });
}

export async function createReport(workload: Workload) {
  return api.post<never, CreatedReport>("/reports", workload);
}

export async function getReport(publicId: string) {
  return api.get<never, PublicReport>(`/reports/${encodeURIComponent(publicId)}`);
}

export async function getModels() {
  return api.get<never, CatalogProvider[]>("/reports/models");
}
