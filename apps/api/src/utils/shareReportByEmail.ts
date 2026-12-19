import { Resend } from "resend";
import { config } from "../config/config.js";

export function createPublicReportUrl(
  frontendUrl: string,
  publicId: string,
): string {
  const baseUrl = frontendUrl.replace(/\/+$/, "");
  const url = new URL(`${baseUrl}/${encodeURIComponent(publicId)}`);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("FRONTEND_URL must use HTTP or HTTPS");
  }

  return url.toString();
}

export async function shareReportByEmail(
  email: string,
  publicId: string,
): Promise<void> {
  const apiKey = config.RESEND_API_KEY;
  const from = config.RESEND_FROM_EMAIL;
  const frontendUrl = config.FRONTEND_URL;

  if (!apiKey || !from || !frontendUrl) {
    throw new Error(
      "RESEND_API_KEY, RESEND_FROM_EMAIL, and FRONTEND_URL must be configured to email reports",
    );
  }

  const reportUrl = createPublicReportUrl(frontendUrl, publicId);
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: "Your TokenTrim report",
    html: `<p>Your TokenTrim report is ready.</p><p><a href="${reportUrl}">View your report</a></p>`,
    text: `Your TokenTrim report is ready: ${reportUrl}`,
  });

  if (error) {
    throw new Error(`Unable to send report link email: ${error.message}`);
  }
}
