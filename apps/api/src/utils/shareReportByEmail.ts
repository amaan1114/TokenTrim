import { Resend } from "resend";
import { config } from "../config/config.js";

/**
 * Builds the link that is emailed and shared with others: `<site>/shared/<publicId>`.
 * It is a read-only view of the report, different from the creator's `/reports/<publicId>`
 * link. Only the site origin of `frontendUrl` is used, so `FRONTEND_URL` may be
 * `https://app.example.com` or `https://app.example.com/reports`.
 */
export function createPublicReportUrl(
  frontendUrl: string,
  publicId: string,
): string {
  const { origin, protocol } = new URL(frontendUrl);

  if (protocol !== "http:" && protocol !== "https:") {
    throw new Error("FRONTEND_URL must use HTTP or HTTPS");
  }

  return `${origin}/shared/${encodeURIComponent(publicId)}`;
}

function buildReportEmailHtml(reportUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f8f7f3;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your LLM cost optimization report is ready to view.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7f3;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
            <tr>
              <td style="padding:0 4px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#14171a;">
                <span style="color:#0f7a4d;">&#9632;</span>&nbsp;TokenTrim
              </td>
            </tr>
            <tr>
              <td style="background:#ffffff;border:1px solid #e4e1d8;border-radius:12px;padding:32px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#14171a;">
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;letter-spacing:-0.02em;color:#14171a;">Your TokenTrim report is ready</h1>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b5258;">
                  We've analyzed your LLM workload. Open the report to see your estimated monthly savings, the models we recommend, and the assumptions behind the numbers.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="background:#14171a;border-radius:8px;">
                      <a href="${reportUrl}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">View your report</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#7b8289;">
                  Button not working? Copy this link into your browser:<br />
                  <a href="${reportUrl}" style="color:#0a5535;word-break:break-all;">${reportUrl}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 4px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#7b8289;">
                You received this email because you asked TokenTrim to send you a report link. Estimates are based on configured pricing and assumptions.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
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
    subject: "Your TokenTrim report is ready",
    html: buildReportEmailHtml(reportUrl),
    text: `Your TokenTrim report is ready.\n\nView your report: ${reportUrl}`,
  });

  if (error) {
    throw new Error(`Unable to send report link email: ${error.message}`);
  }
}
