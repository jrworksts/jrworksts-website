import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./runtime/context";

const mocks = vi.hoisted(() => ({
  insertTradeInquiry: vi.fn(),
  sendSubmissionNotificationEmail: vi.fn(),
}));

vi.mock("./db", () => ({
  getAllInsightsArticles: vi.fn(),
  getInsightsArticleBySlug: vi.fn(),
  insertBottleneckAssessment: vi.fn(),
  getAllBottleneckAssessments: vi.fn(),
  insertContactInquiry: vi.fn(),
  insertTradeInquiry: mocks.insertTradeInquiry,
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

const sharedFields = {
  company: "Harbor Market Group",
  contactName: "Taylor Morgan",
  businessEmail: "taylor@example.com",
  phone: "+1 555 555 0142",
  country: "United States",
  website: "https://example.com",
  productCommodity: "Specialty food products",
};

describe("trade.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The spam guard's per-address limit is module state; start each case fresh.
    resetSubmitRateLimit();
    // These cases cover the optional stored-submission path.
    vi.stubEnv("DATABASE_URL", "mysql://test-only@localhost/test");
    mocks.insertTradeInquiry.mockResolvedValue(73);
    mocks.sendSubmissionNotificationEmail.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("stores and sends a branded email for a buyer sourcing request", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.trade.submit({
      inquiryType: "buyer",
      ...sharedFields,
      estimatedQuantity: "One container monthly",
      specifications: "Shelf-stable products with private-label packaging options.",
      destinationMarket: "Texas and the Gulf Coast",
      targetDeliveryWindow: "First quarter 2027",
      additionalInformation: "Seeking an introductory conversation with qualified suppliers.",
    });

    expect(result).toEqual({ success: true, notified: true, id: 73 });
    expect(mocks.insertTradeInquiry).toHaveBeenCalledWith(expect.objectContaining({
      inquiryType: "buyer",
      company: "Harbor Market Group",
      destinationMarket: "Texas and the Gulf Coast",
    }));
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledWith(expect.objectContaining({
      heading: "Buyer Sourcing Request",
      requesterEmail: "taylor@example.com",
    }));
  });

  it("stores and sends a branded email for a supplier partnership inquiry", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.trade.submit({
      inquiryType: "supplier",
      ...sharedFields,
      supplyCapacity: "Five pallets per week",
      currentExportMarkets: "Canada and Mexico",
      certifications: "Available on request",
      targetMarkets: "United States specialty retail",
      additionalInformation: "Interested in distribution conversations.",
    });

    expect(result).toEqual({ success: true, notified: true, id: 73 });
    expect(mocks.insertTradeInquiry).toHaveBeenCalledWith(expect.objectContaining({
      inquiryType: "supplier",
      supplyCapacity: "Five pallets per week",
      targetMarkets: "United States specialty retail",
    }));
    expect(mocks.sendSubmissionNotificationEmail).toHaveBeenCalledWith(expect.objectContaining({
      heading: "Supplier Partnership Inquiry",
    }));
  });

  it("requires a product or commodity description", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.trade.submit({ inquiryType: "buyer", ...sharedFields, productCommodity: "" })).rejects.toThrow("Product or commodity is required");
  });
});
