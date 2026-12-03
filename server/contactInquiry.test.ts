import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./runtime/context";

const mocks = vi.hoisted(() => ({
  insertContactInquiry: vi.fn(),
  sendSubmissionNotificationEmail: vi.fn(),
}));

vi.mock("./db", () => ({
  getAllInsightsArticles: vi.fn(),
  getInsightsArticleBySlug: vi.fn(),
  insertBottleneckAssessment: vi.fn(),
  getAllBottleneckAssessments: vi.fn(),
  insertContactInquiry: mocks.insertContactInquiry,
}));

vi.mock("./emailHelper", () => ({
  safeHttpUrl: (value: string) => value || undefined,
  sendSubmissionNotificationEmail: mocks.sendSubmissionNotificationEmail,
}));

import { appRouter } from "./routers";
import { resetSubmitRateLimit } from "./runtime/spamGuard";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("contact.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The spam guard's per-address limit is module state; start each case fresh.
    resetSubmitRateLimit();
    // These cases cover the optional stored-submission path.
    vi.stubEnv("DATABASE_URL", "mysql://test-only@localhost/test");
    mocks.insertContactInquiry.mockResolvedValue(42);
    mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["capabilities", "Capabilities Statement Request"],
    ["briefing", "Capability Briefing Request"],
    ["accessibility", "Accessibility Review Request"],
    ["project", "Communications or Digital Project Inquiry"],
    ["teaming", "Teaming Opportunity Inquiry"],
  ] as const)("persists and sends a branded email for a %s request", async (requestType, requestLabel) => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.contact.submit({
      requestType,
      name: "Procurement Contact",
      organization: "Sample Public Agency",
      organizationType: "State agency",
      email: "procurement@example.gov",
      phone: "555-555-0100",
      website: "https://example.gov",
      procurementReference: "RFP-2026-001",
      workstream: "Digital accessibility or document remediation",
      timing: "Active solicitation or immediate need",
      message: "Please send the current capability statement and accessibility workstream summary.",
    });

    expect(result).toEqual({ success: true, notified: true, id: 42 });
    expect(mocks.insertContactInquiry).toHaveBeenCalledWith(expect.objectContaining({
      requestType,
      organization: "Sample Public Agency",
      procurementReference: "RFP-2026-001",
      message: "Please send the current capability statement and accessibility workstream summary.",
    }));
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledWith(expect.objectContaining({
      subject: `${requestLabel} from Procurement Contact`,
      heading: requestLabel,
      requesterName: "Procurement Contact",
      requesterEmail: "procurement@example.gov",
      message: "Please send the current capability statement and accessibility workstream summary.",
    }));
  });

  it("rejects an inquiry that does not describe the request", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.contact.submit({
      requestType: "project",
      name: "Project Contact",
      email: "contact@example.org",
      message: "",
    })).rejects.toThrow("Please describe your request.");
  });
});
