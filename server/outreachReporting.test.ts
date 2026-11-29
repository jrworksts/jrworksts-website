import { afterEach, describe, expect, it, vi } from "vitest";
import { buildOutreachWeeklyRecap, outreachWeeklyRecapHandler } from "./outreachReporting";

afterEach(() => vi.unstubAllEnvs());

describe("Saturday outreach recap", () => {
  it("keeps the recap delivery endpoint permanently archived", async () => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
    vi.stubEnv("SCHEDULER_TOKEN", "test-secret");
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    await outreachWeeklyRecapHandler({ headers: { authorization: "Bearer test-secret" } } as never, { status, json } as never);
    expect(status).toHaveBeenCalledWith(410);
    expect(json).toHaveBeenCalledWith({ ok: false, disabled: true, emailSent: false, error: "Outreach campaigns are archived and unavailable" });
  });

  it("contains no runtime database, SDK, SMTP, or notification imports", async () => {
    const { readFile } = await import("node:fs/promises");
    const source = await readFile(new URL("outreachReporting.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/import\s+(?!type\b).*from ["'](?:\.\/db|\.\/emailHelper|.*_core|.*notification)["']/);
    expect(source).not.toMatch(/sendOwnerEmail|notifyOwner|authenticateRequest/);
  });

  it("summarizes confirmed delivery and campaign segmentation in branded HTML", () => {
    const report = buildOutreachWeeklyRecap({
      runs: [{ id: 1, status: "partial_failure", expectedCount: 3, sentCount: 2, failedCount: 1, unconfirmedCount: 0, alertSentAt: null, lastActivityAt: new Date(), completedAt: new Date(), createdAt: new Date() }],
      emails: [
        { id: 1, runId: 1, prospectId: 1, segment: "nonprofits", toEmail: "one@example.com", subject: "One", body: "One", deliveryStatus: "sent", sentAt: new Date(), deliveredAt: new Date(), failedAt: null, failureReason: null, gmailMessageId: "1" },
        { id: 2, runId: 1, prospectId: 2, segment: "insurance", toEmail: "two@example.com", subject: "Two", body: "Two", deliveryStatus: "sent", sentAt: new Date(), deliveredAt: new Date(), failedAt: null, failureReason: null, gmailMessageId: "2" },
        { id: 3, runId: 1, prospectId: 3, segment: "hvac_trades", toEmail: "three@example.com", subject: "Three", body: "Three", deliveryStatus: "failed", sentAt: new Date(), deliveredAt: null, failedAt: new Date(), failureReason: "Rejected", gmailMessageId: null },
      ],
      stats: { total: 20, pending: 10, queued: 0, emailed: 8, failed: 1, replied: 1 },
    }, new Date("2026-10-19T00:00:00Z"), new Date("2026-10-26T00:00:00Z"));

    expect(report.subject).toContain("Saturday Outreach Recap");
    expect(report.metrics).toEqual({ runCount: 1, prepared: 3, sent: 2, failed: 1, queued: 0 });
    expect(report.html).toContain("JRWorks Outreach");
    expect(report.html).toContain("Campaign segmentation");
    expect(report.html).toContain("HVAC and Trades");
    expect(report.text).toContain("Confirmed sent: 2");
  });
});
