/**
 * GET /api/reports/:publicId does not return the report's internal uuid, but
 * POST /api/leads needs it. We remember it in this browser when a report is
 * created so the creator can submit a lead from the report page.
 */
const KEY = "tokentrim:report-ids";

function read(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function rememberReportId(publicId: string, id: string) {
  const entries = Object.entries({ ...read(), [publicId]: id }).slice(-50);
  window.localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(entries)));
}

export function recallReportId(publicId: string): string | null {
  return read()[publicId] ?? null;
}
