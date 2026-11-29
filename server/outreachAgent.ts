import type { Request, Response } from "express";

/** Archived campaigns are permanently unavailable in this portable application. */
export interface OutreachEmailPayload {
  runId: number;
  prospectId: number;
  toEmail: string;
  subject: string;
  body: string;
  segment: string;
  orgName: string;
  city: string;
}

export function centralBusinessDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

/** Retained for old callers, without claims, prospect reads, accounting writes, or mail. */
export async function prepareOutreachRun() {
  return {
    ok: false,
    disabled: true,
    error: "Outreach campaigns are archived and unavailable",
    alreadyPrepared: false,
    businessDate: centralBusinessDate(),
    runId: null,
    count: 0,
    emails: [] as OutreachEmailPayload[],
    stats: { total: 0, pending: 0, queued: 0, emailed: 0, failed: 0, replied: 0 },
  };
}

function archived(_req: Request, res: Response) {
  return res.status(410).json({ ok: false, disabled: true, error: "Outreach campaigns are archived and unavailable", activeCampaigns: 0 });
}

// No credential, automation flag, or request body can reactivate these handlers.
export async function prepareOutreachHandler(req: Request, res: Response) { return archived(req, res); }
export async function reportOutreachDeliveryHandler(req: Request, res: Response) { return archived(req, res); }
export async function outreachWatchdogHandler(req: Request, res: Response) { return archived(req, res); }
export async function automatedOutreachDeliveryHandler(req: Request, res: Response) { return archived(req, res); }
