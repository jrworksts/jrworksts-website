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
