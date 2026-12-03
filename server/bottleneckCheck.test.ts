import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./runtime/context";

const mocks = vi.hoisted(() => ({
  insertBottleneckAssessment: vi.fn(),
  sendSubmissionNotificationEmail: vi.fn(),
}));

vi.mock("./db", () => ({
  getAllInsightsArticles: vi.fn(),
  getInsightsArticleBySlug: vi.fn(),
  insertBottleneckAssessment: mocks.insertBottleneckAssessment,
  getAllBottleneckAssessments: vi.fn(),
  insertContactInquiry: vi.fn(),
  insertTradeInquiry: vi.fn(),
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

describe("bottleneckCheck.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The spam guard's per-address limit is module state; start each case fresh.
    resetSubmitRateLimit();
    // These cases cover the optional stored-submission path.
    vi.stubEnv("DATABASE_URL", "mysql://test-only@localhost/test");
    mocks.insertBottleneckAssessment.mockResolvedValue(84);
    mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("delivers the assessment through the branded owner email template", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.bottleneckCheck.submit({
      name: "Casey Jordan",
      company: "Sample Hospitality Group",
      email: "casey@example.com",
      phone: "555-555-0128",
      website: "https://example.com",
      industry: "Hospitality",
      teamSize: "16-50",
      salesIssues: ["Not enough leads coming in"],
      followUpIssues: ["Slow response times to inquiries"],
      operationsIssues: ["Too much manual and repetitive work"],
      technologyIssues: ["No clear tech strategy"],
      marketingIssues: ["No content strategy"],
      dataIssues: ["No dashboard or reporting system"],
      ownerDependencyIssues: ["Hard to take time off"],
      biggestChallenge: "Our operating teams need a clearer customer follow-up process.",
      desiredOutcome: "A consistent workflow that supports stronger guest engagement.",
    });

    expect(result).toEqual({ success: true, notified: true, id: 84 });
    expect(mocks.insertBottleneckAssessment).toHaveBeenCalledWith(expect.objectContaining({
      company: "Sample Hospitality Group",
      salesIssues: JSON.stringify(["Not enough leads coming in"]),
    }));
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledWith(expect.objectContaining({
      subject: "New Bottleneck Check Submission from Casey Jordan",
      heading: "New Bottleneck Check Submission",
      requesterName: "Casey Jordan",
      requesterEmail: "casey@example.com",
      messageLabel: "Assessment priorities",
      message: expect.stringContaining("Our operating teams need a clearer customer follow-up process."),
    }));
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledTimes(1);
  });
});
