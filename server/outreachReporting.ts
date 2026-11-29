import type { Request, Response } from "express";
import type { getWeeklyOutreachSummary } from "./db";

type OutreachSummary = Awaited<ReturnType<typeof getWeeklyOutreachSummary>>;

const escapeHtml = (value: string | number) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

export function buildOutreachWeeklyRecap(summary: OutreachSummary, periodStartsAt: Date, periodEndsAt: Date) {
  const sent = summary.emails.filter((email) => email.deliveryStatus === "sent").length;
  const failed = summary.emails.filter((email) => email.deliveryStatus === "failed").length;
  const queued = summary.emails.filter((email) => email.deliveryStatus === "queued").length;
  const prepared = summary.emails.length;
  const runCount = summary.runs.length;
  const segmentRows = ["nonprofits", "insurance", "hvac_trades"].map((segment) => {
    const emails = summary.emails.filter((email) => email.segment === segment);
    return {
      segment: segment === "hvac_trades" ? "HVAC and Trades" : segment.charAt(0).toUpperCase() + segment.slice(1),
      prepared: emails.length,
      sent: emails.filter((email) => email.deliveryStatus === "sent").length,
      failed: emails.filter((email) => email.deliveryStatus === "failed").length,
      queued: emails.filter((email) => email.deliveryStatus === "queued").length,
    };
  });
  const period = `${periodStartsAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })} to ${new Date(periodEndsAt.getTime() - 1).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  const subject = `Saturday Outreach Recap | ${period}`;
  const issueCopy = failed || queued
    ? `${failed} failed and ${queued} awaiting confirmation. Review the Outreach dashboard before the next campaign run.`
    : "All tracked delivery results for the week were confirmed.";
  const metrics = [
    ["Campaign runs", runCount],
    ["Prepared", prepared],
    ["Confirmed sent", sent],
    ["Failed", failed],
    ["Awaiting confirmation", queued],
  ];
  const metricsHtml = metrics.map(([label, value]) => `
    <td style="width:20%;padding:14px 8px;border-right:1px solid #E4E0D8;text-align:center;vertical-align:top;">
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:700;line-height:1;color:#111111;">${escapeHtml(value)}</p>
      <p style="margin:7px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:9px;font-weight:700;letter-spacing:0.8px;line-height:1.35;color:#6B6862;text-transform:uppercase;">${escapeHtml(label)}</p>
    </td>`).join("");
  const segmentHtml = segmentRows.map((row, index) => `
    <tr>
      <td style="padding:12px 14px;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};border-bottom:1px solid #E8E4DC;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;">${escapeHtml(row.segment)}</td>
      <td style="padding:12px 14px;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};border-bottom:1px solid #E8E4DC;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;">${escapeHtml(row.prepared)}</td>
      <td style="padding:12px 14px;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};border-bottom:1px solid #E8E4DC;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;">${escapeHtml(row.sent)}</td>
      <td style="padding:12px 14px;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};border-bottom:1px solid #E8E4DC;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;">${escapeHtml(row.failed)}</td>
      <td style="padding:12px 14px;background:${index % 2 === 0 ? "#FCFBF8" : "#FFFFFF"};border-bottom:1px solid #E8E4DC;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111111;">${escapeHtml(row.queued)}</td>
    </tr>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#F7F5F0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;padding:32px 12px;background:#F7F5F0;"><tr><td align="center">
    <table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;background:#FFFFFF;border:1px solid #E4E0D8;">
      <tr><td style="padding:28px 32px;background:#111111;"><p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.6px;color:#E8AE2D;text-transform:uppercase;">Saturday operations recap</p><p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:27px;font-weight:700;color:#FFFFFF;">JRWorks Outreach</p></td></tr>
      <tr><td style="height:5px;background:#E8AE2D;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:30px 32px 0;"><h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#111111;">Weekly delivery status</h1><p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#4B4B48;">${escapeHtml(period)}</p></td></tr>
      <tr><td style="padding:24px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:1px solid #E4E0D8;border-collapse:collapse;"><tr>${metricsHtml}</tr></table></td></tr>
      <tr><td style="padding:24px 32px 0;"><p style="margin:0 0 9px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.2px;color:#8A6A20;text-transform:uppercase;">Campaign segmentation</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border:1px solid #E4E0D8;border-collapse:collapse;"><tr style="background:#111111;"><th style="padding:11px 14px;text-align:left;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#FFFFFF;text-transform:uppercase;">Campaign</th><th style="padding:11px 7px;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#FFFFFF;text-transform:uppercase;">Prepared</th><th style="padding:11px 7px;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#FFFFFF;text-transform:uppercase;">Sent</th><th style="padding:11px 7px;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#FFFFFF;text-transform:uppercase;">Failed</th><th style="padding:11px 7px;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#FFFFFF;text-transform:uppercase;">Pending</th></tr>${segmentHtml}</table></td></tr>
      <tr><td style="padding:24px 32px 32px;"><div style="padding:16px 18px;border-left:4px solid #E8AE2D;background:#FCFBF8;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#333333;">${escapeHtml(issueCopy)}</div><p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.55;color:#6B6862;">Pipeline now contains ${escapeHtml(summary.stats.pending)} pending, ${escapeHtml(summary.stats.queued)} queued, ${escapeHtml(summary.stats.emailed)} emailed, and ${escapeHtml(summary.stats.failed)} failed prospect records.</p></td></tr>
    </table>
  </td></tr></table>
</body></html>`;
  const text = [
    "JRWorks Outreach Weekly Delivery Status",
    period,
    "",
    `Campaign runs: ${runCount}`,
    `Prepared: ${prepared}`,
    `Confirmed sent: ${sent}`,
    `Failed: ${failed}`,
    `Awaiting confirmation: ${queued}`,
    "",
    "Campaign segmentation:",
    ...segmentRows.map((row) => `${row.segment}: prepared ${row.prepared}, sent ${row.sent}, failed ${row.failed}, awaiting ${row.queued}`),
    "",
    issueCopy,
  ].join("\n");
  return { subject, html, text, metrics: { runCount, prepared, sent, failed, queued } };
}

/** Archived endpoint: rendering historical data above remains pure and local. */
export async function outreachWeeklyRecapHandler(_req: Request, res: Response) {
  return res.status(410).json({ ok: false, disabled: true, emailSent: false, error: "Outreach campaigns are archived and unavailable" });
}
