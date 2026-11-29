/**
 * Sends transactional emails through Gmail SMTP using nodemailer.
 * Requires GMAIL_USER and GMAIL_APP_PASSWORD environment variables.
 * Delivery failures are reported to logs without interrupting form submission.
 */

import nodemailer from "nodemailer";

const BRAND = {
  company: "JRWorks Technical Solutions LLC",
  site: "https://jrworksts.com",
  gold: "#E8AE2D",
  charcoal: "#111111",
  warmWhite: "#F7F5F0",
  muted: "#666666",
} as const;

export type SubmissionEmailField = {
  label: string;
  value: string;
  href?: string;
};

export type SubmissionNotificationEmailParams = {
  subject: string;
  heading: string;
  eyebrow: string;
  requesterName: string;
  requesterEmail: string;
  fields: SubmissionEmailField[];
  messageLabel: string;
  message: string;
};

export type RenderedEmail = {
  subject: string;
  text: string;
  html: string;
};

export type OwnerEmailParams = {
  subject: string;
  html: string;
  text: string;
};

export type OutboundEmailParams = {
  toEmail: string;
  subject: string;
  body: string;
};

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  if (user.trim().toLowerCase() !== "jwells@jrworksts.com") {
    console.error("[Email] Refusing SMTP configuration with an unauthorized sender.");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function cleanHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function multilineHtml(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

export function safeHttpUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function renderFieldValue(field: SubmissionEmailField): string {
  if (field.href) {
    return `<a href="${escapeAttribute(field.href)}" style="color:${BRAND.charcoal};font-weight:700;text-decoration:underline;word-break:break-word;">${multilineHtml(field.value)}</a>`;
  }

  return multilineHtml(field.value);
}

function makeTextFallback(params: SubmissionNotificationEmailParams): string {
  return [
    params.heading,
    "",
    `Submission type: ${params.eyebrow}`,
    "",
    ...params.fields.map((field) => `${field.label}: ${field.value}`),
    "",
    `${params.messageLabel}:`,
    params.message,
    "",
    `Submitted through ${BRAND.site}`,
  ].join("\n");
}

/**
 * Builds the owner-facing email for a website lead. The HTML is table-based and
 * inline-styled so it remains legible in Gmail, Outlook, and mobile email apps.
 */
export function buildSubmissionNotificationEmail(
  params: SubmissionNotificationEmailParams
): RenderedEmail {
  const subject = cleanHeader(params.subject);
  const heading = cleanHeader(params.heading);
  const eyebrow = cleanHeader(params.eyebrow);
  const safeRequesterName = cleanHeader(params.requesterName);
  const replyAddress = cleanHeader(params.requesterEmail);
  const detailsRows = params.fields
    .map(
      (field, index) => `
        <tr>
          <td style="padding:14px 16px;vertical-align:top;width:36%;border-bottom:1px solid #E8E4DC;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.8px;line-height:1.4;color:#6B6862;text-transform:uppercase;">
            ${escapeHtml(field.label)}
          </td>
          <td style="padding:14px 16px;vertical-align:top;border-bottom:1px solid #E8E4DC;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:${BRAND.charcoal};word-break:break-word;">
            ${renderFieldValue(field)}
          </td>
        </tr>`
    )
    .join("");

  const replyHref = `mailto:${encodeURIComponent(replyAddress)}`;

  return {
    subject,
    text: makeTextFallback(params),
    html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.warmWhite};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:0;padding:32px 12px;background:${BRAND.warmWhite};">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E0D8;">
            <tr>
              <td style="padding:28px 32px 24px;background:${BRAND.charcoal};">
                <p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.8px;line-height:1.3;color:${BRAND.gold};text-transform:uppercase;">New website submission</p>
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;line-height:1.15;color:#FFFFFF;">JRWorks TS</p>
              </td>
            </tr>
            <tr>
              <td style="height:5px;background:${BRAND.gold};font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:32px 32px 0;">
                <p style="margin:0 0 9px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;line-height:1.3;color:#8A6A20;text-transform:uppercase;">${escapeHtml(eyebrow)}</p>
                <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:700;line-height:1.15;color:${BRAND.charcoal};">${escapeHtml(heading)}</h1>
                <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#4B4B48;">A new submission from <strong>${escapeHtml(safeRequesterName)}</strong> is ready for review.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 0;">
                <p style="margin:0 0 9px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;line-height:1.3;color:#6B6862;text-transform:uppercase;">Submission details</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:1px solid #E8E4DC;border-collapse:collapse;">
                  ${detailsRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 0;">
                <p style="margin:0 0 9px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;line-height:1.3;color:#6B6862;text-transform:uppercase;">${escapeHtml(params.messageLabel)}</p>
                <div style="padding:20px 20px 20px 22px;border-left:4px solid ${BRAND.gold};background:#FCFBF8;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#333333;white-space:normal;word-break:break-word;">${multilineHtml(params.message)}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 32px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" style="background:${BRAND.gold};">
                      <a href="${escapeAttribute(replyHref)}" style="display:inline-block;padding:14px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1px;line-height:1.2;color:${BRAND.charcoal};text-decoration:none;text-transform:uppercase;">Reply to ${escapeHtml(safeRequesterName)}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background:#F1EFE9;border-top:1px solid #E4E0D8;">
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.55;color:#6B6862;">This notification was generated by a submission on <a href="${BRAND.site}" style="color:#4B4B48;text-decoration:underline;">jrworksts.com</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim(),
  };
}

/**
 * Sends an owner-facing HTML email for a completed website form. The form can
 * still be saved when SMTP is unavailable. The returned delivery flag makes
 * that distinction explicit; no alternate notification service is assumed.
 */
export async function sendSubmissionNotificationEmail(
  params: SubmissionNotificationEmailParams
): Promise<boolean> {
  const transporter = getTransporter();

  if (!transporter) {
    console.warn("[Email] GMAIL_USER or GMAIL_APP_PASSWORD not set. Skipping submission email.");
    return false;
  }

  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL || "jwells@jrworksts.com";
  const email = buildSubmissionNotificationEmail(params);

  try {
    await transporter.sendMail({
      from: `"JRWorks Technical Solutions" <${process.env.GMAIL_USER}>`,
      to: recipient,
      replyTo: cleanHeader(params.requesterEmail),
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
    console.log(`[Email] Submission notification sent to ${recipient}`);
    return true;
  } catch (error) {
    console.error("[Email] Failed to send submission notification:", error);
    return false;
  }
}

/** Sends a branded internal JRWorks report to the configured owner recipient. */
export async function sendOwnerEmail(params: OwnerEmailParams): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[Email] GMAIL_USER or GMAIL_APP_PASSWORD not set. Skipping owner report email.");
    return false;
  }

  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL || "jwells@jrworksts.com";
  try {
    await transporter.sendMail({
      from: `"JRWorks Technical Solutions" <${process.env.GMAIL_USER}>`,
      to: recipient,
      subject: cleanHeader(params.subject),
      text: params.text,
      html: params.html,
    });
    console.log(`[Email] Owner report sent to ${recipient}`);
    return true;
  } catch (error) {
    console.error("[Email] Failed to send owner report:", error);
    return false;
  }
}

/**
 * Legacy website prospecting is archived. This compatibility function never
 * sends a campaign message, even when transactional SMTP is configured.
 */
export async function sendOutboundEmail(_params: OutboundEmailParams): Promise<{
  success: boolean;
  gmailMessageId?: string;
  failureReason?: string;
}> {
  return { success: false, failureReason: "Website outreach is archived." };
}
