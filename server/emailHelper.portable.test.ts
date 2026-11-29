import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ sendMail: vi.fn(), createTransport: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: mocks.createTransport } }));
import { sendOwnerEmail, sendOutboundEmail } from "./emailHelper";

beforeEach(() => {
  mocks.sendMail.mockReset().mockResolvedValue({ messageId: "mock-only" });
  mocks.createTransport.mockReset().mockReturnValue({ sendMail: mocks.sendMail });
  vi.stubEnv("GMAIL_USER", "jwells@jrworksts.com");
  vi.stubEnv("GMAIL_APP_PASSWORD", "mock-only-password");
  vi.stubEnv("CONTACT_NOTIFICATION_EMAIL", "jwells@jrworksts.com");
});
afterEach(() => vi.unstubAllEnvs());

describe("portable email safety", () => {
  it("uses the required authenticated business sender for owner reports", async () => {
    expect(await sendOwnerEmail({ subject: "Mock report", text: "Mock text", html: "<p>Mock text</p>" })).toBe(true);
    expect(mocks.createTransport).toHaveBeenCalledWith(expect.objectContaining({ auth: { user: "jwells@jrworksts.com", pass: "mock-only-password" } }));
    expect(mocks.sendMail).toHaveBeenCalledWith(expect.objectContaining({ from: '"JRWorks Technical Solutions" <jwells@jrworksts.com>', to: "jwells@jrworksts.com" }));
  });
  it("refuses another SMTP sender", async () => {
    vi.stubEnv("GMAIL_USER", "other@example.com");
    expect(await sendOwnerEmail({ subject: "Mock report", text: "Mock text", html: "<p>Mock</p>" })).toBe(false);
    expect(mocks.createTransport).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });
  it("never sends archived website outreach", async () => {
    expect(await sendOutboundEmail({ toEmail: "nobody@example.com", subject: "Must not send", body: "Must not send" })).toEqual({ success: false, failureReason: "Website outreach is archived." });
    expect(mocks.createTransport).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });
});
