import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./runtime/context";

const mocks = vi.hoisted(() => ({
  insertContactInquiry: vi.fn(),
  insertTradeInquiry: vi.fn(),
  insertBottleneckAssessment: vi.fn(),
  sendSubmissionNotificationEmail: vi.fn(),
}));

vi.mock("./db", () => ({
  getAllInsightsArticles: vi.fn(),
  getInsightsArticleBySlug: vi.fn(),
  getAllBottleneckAssessments: vi.fn(),
  getOutreachDashboardData: vi.fn(),
  insertContactInquiry: mocks.insertContactInquiry,
  insertTradeInquiry: mocks.insertTradeInquiry,
  insertBottleneckAssessment: mocks.insertBottleneckAssessment,
}));

vi.mock("./emailHelper", () => ({
  safeHttpUrl: (value: string) => value || undefined,
  sendSubmissionNotificationEmail: mocks.sendSubmissionNotificationEmail,
}));

import { appRouter } from "./routers";
import { resetSubmitRateLimit } from "./runtime/spamGuard";

const caller = () =>
  appRouter.createCaller({
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  });

const submissions = {
  contact: () =>
    caller().contact.submit({
      name: "Procurement Contact",
      email: "procurement@example.gov",
      message: "Please send the capability statement.",
    }),
  trade: () =>
    caller().trade.submit({
      inquiryType: "buyer",
      company: "Example Buyer",
      contactName: "Buyer Contact",
      businessEmail: "buyer@example.com",
      country: "United States",
      productCommodity: "Example commodity",
    }),
  bottleneckCheck: () =>
    caller().bottleneckCheck.submit({
      name: "Owner",
      company: "Example Co",
      email: "owner@example.com",
    }),
} as const;

describe("forms without a database", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The spam guard's per-address limit is module state; start each case fresh.
    resetSubmitRateLimit();
    vi.stubEnv("DATABASE_URL", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(Object.keys(submissions) as (keyof typeof submissions)[])(
    "%s: delivers by email only and writes nothing",
    async form => {
      mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
      await expect(submissions[form]()).resolves.toEqual({
        success: true,
        notified: true,
        id: null,
      });
      expect(mocks.insertContactInquiry).not.toHaveBeenCalled();
      expect(mocks.insertTradeInquiry).not.toHaveBeenCalled();
      expect(mocks.insertBottleneckAssessment).not.toHaveBeenCalled();
      expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledTimes(1);
    }
  );

  it.each(Object.keys(submissions) as (keyof typeof submissions)[])(
    "%s: reports failure instead of success when the email is not delivered",
    async form => {
      mocks.sendSubmissionNotificationEmail.mockResolvedValue(false);
      await expect(submissions[form]()).rejects.toThrow(
        "Please email jwells@jrworksts.com directly"
      );
    }
  );
});

describe("spam guard on public forms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSubmitRateLimit();
    vi.stubEnv("DATABASE_URL", "");
    mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("quietly drops a submission that fills the honeypot and sends no email", async () => {
    await expect(
      caller().contact.submit({
        name: "Procurement Contact",
        email: "procurement@example.gov",
        message: "Please send the capability statement.",
        companyFax: "555-0100",
      })
    ).resolves.toEqual({ success: true, notified: true, id: null });
    expect(mocks.sendSubmissionNotificationEmail).not.toHaveBeenCalled();
  });

  it("refuses the sixth submission from one address within ten minutes", async () => {
    for (let i = 0; i < 5; i++) await submissions.contact();
    await expect(submissions.contact()).rejects.toThrow("Too many submissions");
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledTimes(5);
  });
});

describe("caught submissions are emailed for review, not discarded", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSubmitRateLimit();
    vi.stubEnv("DATABASE_URL", "mysql://test-only@localhost/test");
    mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const subjectOfLastEmail = () =>
    mocks.sendSubmissionNotificationEmail.mock.calls.at(-1)?.[0]?.subject as string;

  it("emails a gibberish submission with a flagged subject and stores nothing", async () => {
    await expect(
      caller().contact.submit({
        name: "Wrlk Ysbvxim",
        email: "bot@example.com",
        message: "RxuMXjBpaloJkgXkYvUt",
      })
    ).resolves.toEqual({ success: true, notified: true, id: null });
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledTimes(1);
    expect(subjectOfLastEmail()).toMatch(/^\[Spam filter caught – gibberish\] /);
    expect(mocks.insertContactInquiry).not.toHaveBeenCalled();
  });

  it("emails a too-fast submission with a flagged subject", async () => {
    await caller().trade.submit({
      inquiryType: "buyer",
      company: "Example Buyer",
      contactName: "Buyer Contact",
      businessEmail: "buyer@example.com",
      country: "United States",
      productCommodity: "Example commodity",
      startedAt: Date.now() - 500,
    });
    expect(subjectOfLastEmail()).toMatch(/^\[Spam filter caught – too-fast\] /);
    expect(mocks.insertTradeInquiry).not.toHaveBeenCalled();
  });

  it("leaves a normal submission's subject unflagged", async () => {
    await submissions.bottleneckCheck();
    expect(subjectOfLastEmail()).not.toMatch(/Spam filter caught/);
    expect(mocks.insertBottleneckAssessment).toHaveBeenCalledTimes(1);
  });

  it("logs rate-limit refusals so they can be alerted on", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let i = 0; i < 5; i++) await submissions.contact();
    await expect(submissions.contact()).rejects.toThrow("Too many submissions");
    expect(warn).toHaveBeenCalledWith("[spam-guard] rate-limited contact submission");
    warn.mockRestore();
  });
});
