import api from "../axios";
import type { CatalogProvider, CreatedReport, PublicReport, Workload } from "@/types/api";




export const extractWorkload = (text: string) => api.post<never, Workload>("/reports/intake/extract", { text });


export const createReport = (workload: Workload) => api.post<never, CreatedReport>("/reports", workload);


export const getReport = (publicId: string) =>
  api.get<never, PublicReport>(`/reports/${encodeURIComponent(publicId)}`);


export const getModels = () => api.get<never, CatalogProvider[]>("/reports/models");
