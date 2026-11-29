import { afterEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import {
  automatedOutreachDeliveryHandler, centralBusinessDate, outreachWatchdogHandler,
  prepareOutreachHandler, prepareOutreachRun, reportOutreachDeliveryHandler,
} from "./outreachAgent";

const mocks = vi.hoisted(() => ({ sendOutboundEmail: vi.fn(), sendOwnerEmail: vi.fn(), getDb: vi.fn(), recordOutreachDeliveryResult: vi.fn(), claimOutreachRunForBusinessDate: vi.fn(), getOutreachStats: vi.fn() }));
vi.mock("./emailHelper", () => ({ sendOutboundEmail: mocks.sendOutboundEmail, sendOwnerEmail: mocks.sendOwnerEmail }));
vi.mock("./db", () => mocks);

afterEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });

function responseRecorder() {
  const result = { statusCode: 200, body: undefined as unknown };
  const res = {
    status(code: number) { result.statusCode = code; return this; },
    json(body: unknown) { result.body = body; return this; },
  };
  return { res: res as unknown as Response, result };
}

describe("permanently archived outreach", () => {
  it("retains Central business-date formatting", () => {
    expect(centralBusinessDate(new Date("2026-10-26T04:30:00Z"))).toBe("2026-10-25");
    expect(centralBusinessDate(new Date("2026-10-26T05:30:00Z"))).toBe("2026-10-26");
  });

  it("returns an inert empty preparation without database claims or SMTP", async () => {
    expect(await prepareOutreachRun()).toEqual(expect.objectContaining({ ok: false, disabled: true, count: 0, emails: [], runId: null }));
    for (const mock of Object.values(mocks)) expect(mock).not.toHaveBeenCalled();
  });

  it.each([
    ["prepare", prepareOutreachHandler], ["delivery report", reportOutreachDeliveryHandler],
    ["watchdog", outreachWatchdogHandler], ["automated send", automatedOutreachDeliveryHandler],
  ])("keeps %s unavailable even with automation enabled and a credential", async (_label, handler) => {
    vi.stubEnv("ENABLE_CONTENT_AUTOMATION", "true");
    vi.stubEnv("SCHEDULER_TOKEN", "test-secret");
    const req = { headers: { authorization: "Bearer test-secret" }, body: { runId: 1, prospectId: 2, success: true, toEmail: "test@example.com" } } as Request;
    const { res, result } = responseRecorder();
    await handler(req, res);
    expect(result.statusCode).toBe(410);
    expect(result.body).toEqual({ ok: false, disabled: true, error: "Outreach campaigns are archived and unavailable", activeCampaigns: 0 });
    for (const mock of Object.values(mocks)) expect(mock).not.toHaveBeenCalled();
  });

  it("contains no runtime database, SMTP, SDK, or notification import", async () => {
    const { readFile } = await import("node:fs/promises");
    const source = await readFile(new URL("outreachAgent.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/from ["'](?:\.\/db|\.\/emailHelper|.*_core|.*notification)["']/);
    expect(source).not.toMatch(/sendOutboundEmail|notifyOwner|authenticateRequest/);
  });
});
