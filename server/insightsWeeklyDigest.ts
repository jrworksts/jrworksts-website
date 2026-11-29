import type { Request, Response } from "express";
import { and, asc, eq, gte, lt, or } from "drizzle-orm";
import { getDb } from "./db";
import { dailyInsightPublications, insightsArticles, insightsDigestDeliveries, insightsDigestSettings, type InsightsArticle } from "../drizzle/schema";
import { sendOwnerEmail, type RenderedEmail } from "./emailHelper";
import { verifySchedulerRequest } from "./integrations/scheduler";
import { notifyOperationalEvent } from "./integrations/notifications";

/** Stable standalone identifiers, not scheduler registration IDs or credentials. */
export const INSIGHTS_DIGEST_SETTINGS_BINDING = "standalone-weekly-insights";
export const INSIGHTS_BATCH_BINDING = "standalone-two-week-insights";

/**
 * Initialize a LOCAL database using its MySQL CLI (never production):
 * mysql --host=127.0.0.1 --user=LOCAL_USER --password LOCAL_DATABASE
 * INSERT INTO insights_digest_settings (id, schedule_cron_task_uid, enabled)
 * VALUES (1, 'standalone-weekly-insights', 0)
 * ON DUPLICATE KEY UPDATE schedule_cron_task_uid=VALUES(schedule_cron_task_uid), enabled=0;
 * SELECT id, schedule_cron_task_uid, enabled FROM insights_digest_settings;
 * This deterministic upsert binds id=1 and always leaves sending disabled.
 * Activation is separately authorized: configure ENABLE_CONTENT_AUTOMATION=true
 * and a nonempty SCHEDULER_TOKEN distinct from ARTICLE_PUBLISH_TOKEN first, then
 * UPDATE insights_digest_settings SET enabled=1
 * WHERE id=1 AND schedule_cron_task_uid='standalone-weekly-insights';
 * Do not run activation unless both environment prerequisites are configured.
 * Do not copy an old scheduler registration
 * UID or replace/delete delivery receipts. No settings are initialized at startup.
 * Neither SQL statement registers a schedule. No production writes are part of setup.
 */

const ZONE = "America/Chicago";
function digestSiteOrigin(): string {
  const configured = process.env.CANONICAL_ORIGIN?.trim();
  if (!configured) return "https://jrworksts.com";
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("CANONICAL_ORIGIN must be an HTTP(S) site origin without credentials.");
  }
  return url.origin;
}
const esc = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const timeLabel = (date: Date) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).format(date);
const dateLabel = (date: Date) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, month: "short", day: "numeric", year: "numeric" }).format(date);

/** Saturday noon Central, resolved independently at both ends for DST-safe windows. */
function centralNoon(day: string): Date {
  const seed = new Date(`${day}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(seed);
  const p = Object.fromEntries(parts.filter((v) => v.type !== "literal").map((v) => [v.type, Number(v.value)]));
  const displayed = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return new Date(seed.getTime() * 2 - displayed);
}

export function weeklyInsightsWindow(now = new Date()) {
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const day = new Date(`${localDay}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 1) % 7));
  let weekEnd = day.toISOString().slice(0, 10);
  if (centralNoon(weekEnd) > now) {
    day.setUTCDate(day.getUTCDate() - 7);
    weekEnd = day.toISOString().slice(0, 10);
  }
  day.setUTCDate(day.getUTCDate() - 7);
  return { weekEnd, from: centralNoon(day.toISOString().slice(0, 10)), to: centralNoon(weekEnd) };
}

export type InsightsDigestReport = {
  from: Date;
  to: Date;
  articles: Pick<InsightsArticle, "title" | "slug" | "category" | "publishedAt" | "createdAt" | "readTime">[];
  failures: { businessDate: string; errorMessage: string | null }[];
};

export function buildWeeklyInsightsEmail(report: InsightsDigestReport): RenderedEmail {
  const published = report.articles.filter((a) => a.publishedAt >= report.from && a.publishedAt < report.to);
  const scheduled = report.articles.filter((a) => a.createdAt >= report.from && a.createdAt < report.to && a.publishedAt >= report.to);
  const period = `${dateLabel(report.from)} to ${dateLabel(report.to)}`;
  const subject = `JRWorks Insights: Weekly article summary | ${dateLabel(report.to)}`;
  const site = digestSiteOrigin();
  const articleUrl = (slug: string) => `${site}/insights/${encodeURIComponent(slug)}`;
  const renderSection = (title: string, items: typeof report.articles, future: boolean) => `<tr><td style="padding:24px 28px 0;background:#FFFFFF;"><h2 style="margin:0 0 14px;font:700 20px Arial,Helvetica,sans-serif;color:#111111;">${title}</h2>${items.length ? items.map((a) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E5E0D7;"><tr><td style="padding:16px 0;background:#FFFFFF;"><p style="margin:0 0 7px;font:700 11px Arial,Helvetica,sans-serif;letter-spacing:1px;color:#8D5A0B;text-transform:uppercase;">${esc(a.category)}</p><p style="margin:0 0 8px;font:700 17px/1.4 Arial,Helvetica,sans-serif;color:#111111;">${esc(a.title)}</p><p style="margin:0 0 10px;font:14px/1.5 Arial,Helvetica,sans-serif;color:#666666;">${future ? "Scheduled" : "Published"}: ${dateLabel(a.publishedAt)} at ${timeLabel(a.publishedAt)} Central · ${esc(a.readTime)}</p><a href="${esc(articleUrl(a.slug))}" style="font:700 14px Arial,Helvetica,sans-serif;color:#8D5A0B;text-decoration:underline;">${future ? "Article URL (available after publication)" : "Read article"}</a></td></tr></table>`).join("") : '<p style="margin:0;font:15px/1.6 Arial,Helvetica,sans-serif;color:#666666;">No articles in this section for the reporting period.</p>'}</td></tr>`;
  const failureText = report.failures.map((f) => `${f.businessDate}: ${f.errorMessage || "Generation did not complete"}`);
  const text = ["JRWorks Insights | Weekly article summary", period, `${published.length} published | ${scheduled.length} newly scheduled | ${report.failures.length} scheduling failures`, "", "Published this week", ...published.map((a) => `${a.title}\n${a.category} | ${dateLabel(a.publishedAt)}\n${articleUrl(a.slug)}`), "", "Newly scheduled", ...scheduled.map((a) => `${a.title}\n${a.category} | ${dateLabel(a.publishedAt)}\nAvailable after publication: ${articleUrl(a.slug)}`), "", "Scheduling issues", ...(failureText.length ? failureText : ["No recorded scheduling failures in this reporting period."]), "", "This consolidated operational summary replaces individual article alerts. Daily publication and the Tuesday content batch are unchanged.", "JRWorks Technical Solutions LLC", "jwells@jrworksts.com", "757-303-8058"].join("\n");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;padding:0;background:#F7F5F0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5F0;"><tr><td align="center" style="padding:28px 12px;"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid #E5E0D7;"><tr><td style="padding:30px 28px;background:#111111;"><p style="margin:0 0 12px;font:700 11px Arial,Helvetica,sans-serif;letter-spacing:2px;color:#E8AE2D;text-transform:uppercase;">JRWorks Insights</p><h1 style="margin:0;font:800 30px/1.15 Arial,Helvetica,sans-serif;color:#FFFFFF;">Your weekly article summary.</h1><p style="margin:14px 0 0;font:14px Arial,Helvetica,sans-serif;color:#CCCCCC;">${period} · Central time</p></td></tr><tr><td style="height:4px;background:#E8AE2D;"></td></tr><tr><td style="padding:24px 28px;background:#F7F5F0;"><p style="margin:0;font:700 17px/1.6 Arial,Helvetica,sans-serif;color:#111111;">${published.length} published · ${scheduled.length} newly scheduled · ${report.failures.length} issues</p><p style="margin:10px 0 0;font:15px/1.6 Arial,Helvetica,sans-serif;color:#666666;">One consolidated update on website content. Scheduled article URLs remain unavailable until their publication time.</p></td></tr>${renderSection("Published this week", published, false)}${renderSection("Newly scheduled articles", scheduled, true)}<tr><td style="padding:24px 28px;background:#FFFFFF;"><h2 style="margin:0 0 12px;font:700 20px Arial,Helvetica,sans-serif;color:#111111;">Scheduling issues</h2>${failureText.length ? failureText.map((f) => `<p style="margin:0 0 10px;font:14px/1.6 Arial,Helvetica,sans-serif;color:#666666;word-break:break-word;">${esc(f)}</p>`).join("") : '<p style="margin:0;font:15px/1.6 Arial,Helvetica,sans-serif;color:#666666;">No recorded scheduling failures in this reporting period.</p>'}</td></tr><tr><td style="padding:24px 28px;background:#111111;"><p style="margin:0 0 12px;font:14px/1.6 Arial,Helvetica,sans-serif;color:#CCCCCC;">Individual article alerts are off. Daily website publication continues unchanged.</p><p style="margin:0;font:12px/1.7 Arial,Helvetica,sans-serif;color:#CCCCCC;">JRWorks Technical Solutions LLC<br>jwells@jrworksts.com<br>757-303-8058</p></td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}

export async function loadWeeklyInsightsReport(from: Date, to: Date): Promise<InsightsDigestReport> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const articles = await db.select().from(insightsArticles).where(or(and(gte(insightsArticles.createdAt, from), lt(insightsArticles.createdAt, to)), and(gte(insightsArticles.publishedAt, from), lt(insightsArticles.publishedAt, to)))).orderBy(asc(insightsArticles.publishedAt));
  const failures = await db.select({ businessDate: dailyInsightPublications.businessDate, errorMessage: dailyInsightPublications.errorMessage }).from(dailyInsightPublications).where(and(eq(dailyInsightPublications.status, "failed"), gte(dailyInsightPublications.updatedAt, from), lt(dailyInsightPublications.updatedAt, to)));
  return { from, to, articles, failures };
}

export async function claimWeeklyDigest(weekEnd: string, binding = INSIGHTS_DIGEST_SETTINGS_BINDING): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    await db.insert(insightsDigestDeliveries).values({ weekEnd, status: "sending", scheduleCronTaskUid: binding });
    return true;
  } catch (error) {
    const duplicate = /duplicate/i.test(String(error instanceof Error ? error.message + " " + String(error.cause) : error));
    if (!duplicate) throw error;
    const [result] = await db.update(insightsDigestDeliveries).set({ status: "sending", errorMessage: null }).where(and(eq(insightsDigestDeliveries.weekEnd, weekEnd), eq(insightsDigestDeliveries.status, "failed")));
    return result.affectedRows === 1;
  }
}

export async function weeklyInsightsDigestHandler(req: Request, res: Response) {
  if (!verifySchedulerRequest(req)) return res.status(403).json({ error: "scheduler-only endpoint or content automation disabled" });
  let claimedWeek: string | undefined;
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const [settings] = await db.select().from(insightsDigestSettings).where(eq(insightsDigestSettings.scheduleCronTaskUid, INSIGHTS_DIGEST_SETTINGS_BINDING)).limit(1);
    if (!settings || !settings.enabled) return res.json({ ok: true, skipped: "orphan-or-disabled" });
    const window = weeklyInsightsWindow();
    if (!await claimWeeklyDigest(window.weekEnd)) return res.json({ ok: true, skipped: "already-claimed", weekEnd: window.weekEnd });
    claimedWeek = window.weekEnd;
    const report = await loadWeeklyInsightsReport(window.from, window.to);
    const sent = await sendOwnerEmail(buildWeeklyInsightsEmail(report));
    if (!sent) throw new Error("Weekly Insights SMTP delivery failed; report has not been marked sent.");
    // Do not retry after SMTP acceptance even if saving the receipt is interrupted.
    claimedWeek = undefined;
    await db.update(insightsDigestDeliveries).set({ status: "sent", sentAt: new Date(), errorMessage: null }).where(eq(insightsDigestDeliveries.weekEnd, window.weekEnd));
    return res.json({ ok: true, emailSent: true, weekEnd: window.weekEnd, articleCount: report.articles.length, failures: report.failures.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (claimedWeek) {
      try {
        const db = await getDb();
        await db?.update(insightsDigestDeliveries).set({ status: "failed", errorMessage: message }).where(eq(insightsDigestDeliveries.weekEnd, claimedWeek));
      } catch (receiptError) {
        console.error("[InsightsWeeklyDigest] Failed to save failure receipt:", receiptError);
      }
    }
    console.error("[InsightsWeeklyDigest]", message);
    try { await notifyOperationalEvent({ title: "JRWorks weekly Insights email could not complete", content: "The weekly content summary could not complete. No individual article alerts were re-enabled. Inspect the Insights weekly digest job and its delivery receipt." }); } catch { /* Preserve the original failure. */ }
    return res.status(500).json({ error: message, context: { url: req.url, binding: INSIGHTS_DIGEST_SETTINGS_BINDING }, timestamp: new Date().toISOString() });
  }
}
